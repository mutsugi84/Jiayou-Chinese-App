import data from "../../../../../content/zh/phase3/resource-hub.json";
import { resourceHubSchema, type ResourceHub } from "@jiayou/content-schema/resource-hub";

export const resourceHub: ResourceHub = resourceHubSchema.parse(data);
