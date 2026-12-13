/* eslint-disable @next/next/no-sync-scripts -- The saved text size must be applied before the first paint. */
import { getReaderInitialStateScriptUrl } from "@/constants/reader";

function ReaderStateScript() {
  return <script src={getReaderInitialStateScriptUrl()} />;
}

export default ReaderStateScript;
