import dayjs, { DATE_FORMAT, ZONE } from "./dayjs.js";

export const getTodayCairo = () => dayjs().tz(ZONE).format(DATE_FORMAT);