import { Router } from "express";
import * as tableService from "./table.service.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./table.validation.js";
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { endpoint } from "./table.authorization.js";
import { authorization } from "../../middleware/authorization.middleware.js";
import { authentication } from "../../middleware/authentication.middleware.js";

const router = Router();

router.post("/restaurant/:restaurantId", authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.addTable }), validation(validators.addTable), tableService.addTable);
router.patch("/:tableId", authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.updateTable }), validation(validators.updateTable), tableService.updateTable);
router.get("/:restaurantId", validation(validators.getTables), tableService.getTables);
router.delete("/:tableId", authentication({ tokenType: tokenTypeEnum.access }), authorization({ accessRoles: endpoint.deleteTable }), validation(validators.deleteTable), tableService.deleteTable)

export default router;