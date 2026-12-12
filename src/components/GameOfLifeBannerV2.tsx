"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  FaDiceFive,
  FaPause,
  FaPlay,
  FaQuestionCircle,
  FaStepForward,
  FaTrash,
} from "react-icons/fa";
import { IoIosArrowForward } from "react-icons/io";
import GameOfLifeBanner from "./GameOfLifeBanner";

const WIDTH = 690;
const HEIGHT = 240;
const CELL_SIZE = 2;
const GRID_COLUMNS = WIDTH / CELL_SIZE;
const GRID_ROWS = HEIGHT / CELL_SIZE;
const GENERATION_INTERVAL_MS = 150;

const EDIT_CLEAR = 0;
const EDIT_RANDOM = 1;
const EDIT_DRAW = 2;

const vertexShaderSource = `#version 300 es
precision highp float;

out vec2 vUv;

void main() {
  vec2 position = vec2(
    float((gl_VertexID << 1) & 2),
    float(gl_VertexID & 2)
  );

  vUv = position;
  gl_Position = vec4(position * 2.0 - 1.0, 0.0, 1.0);
}
`;

const simulationShaderSource = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uState;

out vec4 outColor;

int readCell(ivec2 position, ivec2 size) {
  ivec2 wrappedPosition = (position + size) % size;
  return int(texelFetch(uState, wrappedPosition, 0).r > 0.5);
}

void main() {
  ivec2 size = textureSize(uState, 0);
  ivec2 cell = ivec2(gl_FragCoord.xy);

  int neighbours =
    readCell(cell + ivec2(-1, -1), size) +
    readCell(cell + ivec2( 0, -1), size) +
    readCell(cell + ivec2( 1, -1), size) +
    readCell(cell + ivec2(-1,  0), size) +
    readCell(cell + ivec2( 1,  0), size) +
    readCell(cell + ivec2(-1,  1), size) +
    readCell(cell + ivec2( 0,  1), size) +
    readCell(cell + ivec2( 1,  1), size);

  bool alive = readCell(cell, size) == 1;
  bool nextAlive = neighbours == 3 || (alive && neighbours == 2);

  outColor = vec4(nextAlive ? 1.0 : 0.0, 0.0, 0.0, 1.0);
}
`;

const editShaderSource = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uState;
uniform ivec2 uLineStart;
uniform ivec2 uLineEnd;
uniform int uMode;
uniform float uSeed;

out vec4 outColor;

float randomValue(vec2 position) {
  return fract(sin(dot(position, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  float state = texelFetch(uState, cell, 0).r;

  if (uMode == ${EDIT_CLEAR}) {
    state = 0.0;
  } else if (uMode == ${EDIT_RANDOM}) {
    state = step(0.6, randomValue(vec2(cell) + uSeed));
  } else if (uMode == ${EDIT_DRAW}) {
    vec2 cellCenter = vec2(cell) + 0.5;
    vec2 lineStart = vec2(uLineStart) + 0.5;
    vec2 lineEnd = vec2(uLineEnd) + 0.5;
    vec2 line = lineEnd - lineStart;
    float lineLengthSquared = dot(line, line);
    float positionOnLine = lineLengthSquared > 0.0
      ? clamp(dot(cellCenter - lineStart, line) / lineLengthSquared, 0.0, 1.0)
      : 0.0;
    float distanceToLine = length(
      cellCenter - (lineStart + line * positionOnLine)
    );

    if (distanceToLine <= 0.5) {
      state = 1.0;
    }
  }

  outColor = vec4(state, 0.0, 0.0, 1.0);
}
`;

const renderShaderSource = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uState;
uniform vec4 uAliveColor;
uniform vec4 uDeadColor;
uniform float uCellSize;

out vec4 outColor;

void main() {
  ivec2 size = textureSize(uState, 0);
  ivec2 cell = ivec2(gl_FragCoord.xy / uCellSize);
  bool alive = texelFetch(uState, clamp(cell, ivec2(0), size - 1), 0).r > 0.5;

  outColor = alive ? uAliveColor : uDeadColor;
}
`;

type ProgramUniforms = {
  stepState: WebGLUniformLocation;
  editState: WebGLUniformLocation;
  editLineStart: WebGLUniformLocation;
  editLineEnd: WebGLUniformLocation;
  editMode: WebGLUniformLocation;
  editSeed: WebGLUniformLocation;
  renderState: WebGLUniformLocation;
  renderAliveColor: WebGLUniformLocation;
  renderDeadColor: WebGLUniformLocation;
  renderCellSize: WebGLUniformLocation;
};

type Simulation = {
  gl: WebGL2RenderingContext;
  vertexArray: WebGLVertexArrayObject;
  stepProgram: WebGLProgram;
  editProgram: WebGLProgram;
  renderProgram: WebGLProgram;
  uniforms: ProgramUniforms;
  textures: [WebGLTexture, WebGLTexture];
  framebuffers: [WebGLFramebuffer, WebGLFramebuffer];
  current: 0 | 1;
};

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error("Unable to create WebGL shader.");
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || "Unable to compile WebGL shader.");
  }

  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  fragmentShaderSource: string,
) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = compileShader(
    gl,
    gl.FRAGMENT_SHADER,
    fragmentShaderSource,
  );
  const program = gl.createProgram();

  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    throw new Error("Unable to create WebGL program.");
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message || "Unable to link WebGL program.");
  }

  return program;
}

function getUniform(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  name: string,
) {
  const location = gl.getUniformLocation(program, name);
  if (location === null) {
    throw new Error(`Missing WebGL uniform: ${name}`);
  }
  return location;
}

function createStateTexture(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture();
  if (!texture) {
    throw new Error("Unable to create WebGL texture.");
  }

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA8,
    GRID_COLUMNS,
    GRID_ROWS,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );

  return texture;
}

function createStateFramebuffer(
  gl: WebGL2RenderingContext,
  texture: WebGLTexture,
) {
  const framebuffer = gl.createFramebuffer();
  if (!framebuffer) {
    throw new Error("Unable to create WebGL framebuffer.");
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );

  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error("WebGL framebuffer is incomplete.");
  }

  return framebuffer;
}

function createSimulation(gl: WebGL2RenderingContext): Simulation {
  const stepProgram = createProgram(gl, simulationShaderSource);
  const editProgram = createProgram(gl, editShaderSource);
  const renderProgram = createProgram(gl, renderShaderSource);
  const vertexArray = gl.createVertexArray();
  const textures = [createStateTexture(gl), createStateTexture(gl)] as [
    WebGLTexture,
    WebGLTexture,
  ];

  if (!vertexArray) {
    throw new Error("Unable to create WebGL vertex array.");
  }

  const framebuffers = [
    createStateFramebuffer(gl, textures[0]),
    createStateFramebuffer(gl, textures[1]),
  ] as [WebGLFramebuffer, WebGLFramebuffer];

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  return {
    gl,
    vertexArray,
    stepProgram,
    editProgram,
    renderProgram,
    uniforms: {
      stepState: getUniform(gl, stepProgram, "uState"),
      editState: getUniform(gl, editProgram, "uState"),
      editLineStart: getUniform(gl, editProgram, "uLineStart"),
      editLineEnd: getUniform(gl, editProgram, "uLineEnd"),
      editMode: getUniform(gl, editProgram, "uMode"),
      editSeed: getUniform(gl, editProgram, "uSeed"),
      renderState: getUniform(gl, renderProgram, "uState"),
      renderAliveColor: getUniform(gl, renderProgram, "uAliveColor"),
      renderDeadColor: getUniform(gl, renderProgram, "uDeadColor"),
      renderCellSize: getUniform(gl, renderProgram, "uCellSize"),
    },
    textures,
    framebuffers,
    current: 0,
  };
}

function drawFullscreen(simulation: Simulation, program: WebGLProgram) {
  const { gl } = simulation;
  gl.useProgram(program);
  gl.bindVertexArray(simulation.vertexArray);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function stepSimulation(simulation: Simulation) {
  const { gl, current } = simulation;
  const next = current === 0 ? 1 : 0;

  gl.bindFramebuffer(gl.FRAMEBUFFER, simulation.framebuffers[next]);
  gl.viewport(0, 0, GRID_COLUMNS, GRID_ROWS);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, simulation.textures[current]);
  gl.useProgram(simulation.stepProgram);
  gl.uniform1i(simulation.uniforms.stepState, 0);
  gl.bindVertexArray(simulation.vertexArray);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  simulation.current = next;
}

function editSimulation(
  simulation: Simulation,
  mode: number,
  lineStart?: [number, number],
  lineEnd?: [number, number],
) {
  const { gl, current } = simulation;
  const next = current === 0 ? 1 : 0;

  gl.bindFramebuffer(gl.FRAMEBUFFER, simulation.framebuffers[next]);
  gl.viewport(0, 0, GRID_COLUMNS, GRID_ROWS);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, simulation.textures[current]);
  gl.useProgram(simulation.editProgram);
  gl.uniform1i(simulation.uniforms.editState, 0);
  gl.uniform2i(
    simulation.uniforms.editLineStart,
    lineStart?.[0] ?? -1,
    lineStart?.[1] ?? -1,
  );
  gl.uniform2i(
    simulation.uniforms.editLineEnd,
    lineEnd?.[0] ?? -1,
    lineEnd?.[1] ?? -1,
  );
  gl.uniform1i(simulation.uniforms.editMode, mode);
  gl.uniform1f(simulation.uniforms.editSeed, Math.random() * 1000);
  gl.bindVertexArray(simulation.vertexArray);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  simulation.current = next;
}

function renderSimulation(simulation: Simulation, isDark: boolean) {
  const { gl } = simulation;
  const aliveColor = isDark
    ? [27 / 255, 38 / 255, 44 / 255, 1]
    : [241 / 255, 240 / 255, 232 / 255, 1];
  const deadColor = isDark
    ? [241 / 255, 240 / 255, 232 / 255, 1]
    : [27 / 255, 38 / 255, 44 / 255, 1];

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, WIDTH, HEIGHT);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, simulation.textures[simulation.current]);
  gl.useProgram(simulation.renderProgram);
  gl.uniform1i(simulation.uniforms.renderState, 0);
  gl.uniform4fv(simulation.uniforms.renderAliveColor, aliveColor);
  gl.uniform4fv(simulation.uniforms.renderDeadColor, deadColor);
  gl.uniform1f(simulation.uniforms.renderCellSize, CELL_SIZE);
  gl.bindVertexArray(simulation.vertexArray);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function disposeSimulation(simulation: Simulation) {
  const { gl } = simulation;
  gl.deleteProgram(simulation.stepProgram);
  gl.deleteProgram(simulation.editProgram);
  gl.deleteProgram(simulation.renderProgram);
  gl.deleteVertexArray(simulation.vertexArray);
  gl.deleteTexture(simulation.textures[0]);
  gl.deleteTexture(simulation.textures[1]);
  gl.deleteFramebuffer(simulation.framebuffers[0]);
  gl.deleteFramebuffer(simulation.framebuffers[1]);
}

function GameOfLifeBannerV2() {
  const { resolvedTheme } = useTheme();
  const [isPlaying, setPlaying] = useState(true);
  const [isDrawing, setDrawing] = useState(false);
  const [isOptionOpen, setOptionOpen] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  const canvasRef = useRef<null | HTMLCanvasElement>(null);
  const simulationRef = useRef<null | Simulation>(null);
  const isPlayingRef = useRef(true);
  const isDrawingRef = useRef(false);
  const isDarkRef = useRef(false);
  const isPointerDownRef = useRef(false);
  const lastDrawnCellRef = useRef<null | [number, number]>(null);
  const needsRenderRef = useRef(true);
  const lastStepRef = useRef(0);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
    needsRenderRef.current = true;
  }, [resolvedTheme]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    if (isPlaying) {
      lastStepRef.current = performance.now();
    }
  }, [isPlaying]);

  useEffect(() => {
    isDrawingRef.current = isDrawing;
  }, [isDrawing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
    });

    if (!gl) {
      setUseFallback(true);
      return;
    }

    let simulation: Simulation;
    try {
      simulation = createSimulation(gl);
    } catch (error) {
      console.error(
        "Unable to initialize the WebGL Game of Life banner.",
        error,
      );
      setUseFallback(true);
      return;
    }

    simulationRef.current = simulation;
    editSimulation(simulation, EDIT_RANDOM);
    needsRenderRef.current = true;
    lastStepRef.current = performance.now();

    let animationFrame = 0;
    const animate = (time: number) => {
      if (
        isPlayingRef.current &&
        !isDrawingRef.current &&
        time - lastStepRef.current >= GENERATION_INTERVAL_MS
      ) {
        stepSimulation(simulation);
        lastStepRef.current = time;
        needsRenderRef.current = true;
      }

      if (needsRenderRef.current) {
        renderSimulation(simulation, isDarkRef.current);
        needsRenderRef.current = false;
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      disposeSimulation(simulation);
      simulationRef.current = null;
    };
  }, []);

  function togglePlaying() {
    setPlaying((playing) => {
      const nextPlaying = !playing;
      isPlayingRef.current = nextPlaying;
      if (nextPlaying) {
        lastStepRef.current = performance.now();
      }
      return nextPlaying;
    });
  }

  function stepOnce() {
    const simulation = simulationRef.current;
    if (!simulation) return;

    stepSimulation(simulation);
    lastStepRef.current = performance.now();
    needsRenderRef.current = true;
  }

  function clear() {
    const simulation = simulationRef.current;
    if (!simulation) return;

    editSimulation(simulation, EDIT_CLEAR);
    needsRenderRef.current = true;
  }

  function randomize() {
    const simulation = simulationRef.current;
    if (!simulation) return;

    editSimulation(simulation, EDIT_RANDOM);
    needsRenderRef.current = true;
  }

  function drawAtPointer(event: React.PointerEvent<HTMLCanvasElement>) {
    const simulation = simulationRef.current;
    if (!simulation) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    if (x < 0 || x >= 1 || y < 0 || y >= 1) return;

    const column = Math.floor(x * GRID_COLUMNS);
    const row = Math.floor(y * GRID_ROWS);

    const nextCell: [number, number] = [column, GRID_ROWS - 1 - row];
    const previousCell = lastDrawnCellRef.current ?? nextCell;

    editSimulation(simulation, EDIT_DRAW, previousCell, nextCell);
    lastDrawnCellRef.current = nextCell;
    needsRenderRef.current = true;
  }

  function startDrawing(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    isPointerDownRef.current = true;
    isDrawingRef.current = true;
    lastDrawnCellRef.current = null;
    setDrawing(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    drawAtPointer(event);
  }

  function continueDrawing(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!isPointerDownRef.current) return;
    drawAtPointer(event);
  }

  function stopDrawing(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!isPointerDownRef.current) return;

    isPointerDownRef.current = false;
    isDrawingRef.current = false;
    lastDrawnCellRef.current = null;
    setDrawing(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  if (useFallback) {
    return <GameOfLifeBanner />;
  }

  return (
    <div className="relative">
      <div className="absolute flex flex-row p-2 rounded-br-md bg-pampas text-martinique dark:bg-blackPearl dark:text-pampas">
        <div
          className={`flex flex-row gap-3 overflow-hidden duration-200 transition-[width] ${
            isOptionOpen ? "w-[130px]" : "w-0"
          }`}
        >
          <button
            type="button"
            aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
            onClick={togglePlaying}
          >
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>
          <button
            type="button"
            aria-label="Advance one generation"
            onClick={stepOnce}
          >
            <FaStepForward />
          </button>
          <button type="button" aria-label="Clear simulation" onClick={clear}>
            <FaTrash />
          </button>
          <button
            type="button"
            aria-label="Randomize simulation"
            onClick={randomize}
          >
            <FaDiceFive />
          </button>
          <Link
            aria-label="Learn about Conway's Game of Life"
            target="_blank"
            rel="noreferrer"
            href="https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life"
          >
            <FaQuestionCircle />
          </Link>
        </div>
        <button
          type="button"
          aria-label={isOptionOpen ? "Hide controls" : "Show controls"}
          className={`dark:text-nepal text-tabasco ${
            isOptionOpen ? "ml-3" : "ml-0"
          }`}
          onClick={() => setOptionOpen((open) => !open)}
        >
          <IoIosArrowForward
            className={`transition-transform duration-200 ${
              isOptionOpen ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>
      </div>
      <canvas
        aria-label="Conway's Game of Life simulation"
        role="img"
        className="bg-blackPearl dark:bg-pampas"
        style={{ touchAction: "none", imageRendering: "pixelated" }}
        onPointerDown={startDrawing}
        onPointerMove={continueDrawing}
        onPointerUp={stopDrawing}
        onPointerCancel={stopDrawing}
        width={WIDTH}
        height={HEIGHT}
        ref={canvasRef}
      />
    </div>
  );
}

export default GameOfLifeBannerV2;
