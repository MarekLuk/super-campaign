import { randomBytes } from "crypto";
export const genId = () => randomBytes(8).toString("hex");
