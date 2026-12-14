import dayjs from "./dayjs.js";

export const toHour = (time) => dayjs(time, "hh:mm A").hour();

// closing at 12:00 AM means midnight, the end of the day
export const toClosingHour = (time) => toHour(time) || 24;

export const toLabel = (hour) => dayjs().hour(hour).minute(0).format("hh:mm A");