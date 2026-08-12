import app from "./app";
import { env } from "./config/env";

app.listen(env.port, () => {
  console.log(`EPUSKESMAS server berjalan di http://localhost:${env.port}`);
  console.log(`Mode: ${env.nodeEnv}`);
});
