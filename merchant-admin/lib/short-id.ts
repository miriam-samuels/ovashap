export const shortId = (id: string) => `#${id.split("-")[0].toUpperCase()}`;

export const truncateMiddle = (value: string, head = 10, tail = 6) =>
  value.length > head + tail + 1 ? `${value.slice(0, head)}…${value.slice(-tail)}` : value;
