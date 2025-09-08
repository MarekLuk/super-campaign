// since campaign/vouchers are not saved in real db
// fine to use nounique solution for simplicity

import { randomBytes } from "crypto";
export const genId = () => randomBytes(8).toString("hex");
