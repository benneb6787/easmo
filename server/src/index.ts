import "dotenv/config";
import { createApp } from "./app.js";
import { scheduleImportJobCleanup } from "./services/customer-import-cleanup.service.js";

const app = express();
const PORT = 3001;
const app = createApp();

scheduleImportJobCleanup();

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});