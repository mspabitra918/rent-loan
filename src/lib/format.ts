export function money(value: number, { cents = false } = {}) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(value);
}

export const BUSINESS_TIME_ZONE = "America/Chicago";

const US_TIME_ZONE =
  /^(US\/.+|America\/(New_York|Detroit|Chicago|Menominee|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Puerto_Rico|St_Thomas|Louisville|Indianapolis|Fort_Wayne|Shiprock|(Indiana|Kentucky|North_Dakota)\/.+)|Pacific\/(Honolulu|Guam|Saipan|Pago_Pago))$/;

/**
 * The applicant's time zone. Applicants live in the US, so a browser set to a
 * zone elsewhere is treated as Central: otherwise business hours fall at night
 * there and almost every callback time is ruled out.
 */
export function applicantTimeZone() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return US_TIME_ZONE.test(zone) ? zone : BUSINESS_TIME_ZONE;
}

/** "Central Time" */
export const timeZoneName = (timeZone: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longGeneric" })
    .formatToParts(new Date())
    .find((part) => part.type === "timeZoneName")?.value ?? timeZone;

function formatDate(
  iso: string | null | undefined,
  options: Intl.DateTimeFormatOptions,
  timeZone?: string | null,
) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      ...options,
      timeZone: timeZone || undefined,
    }).format(date);
  } catch {
    // An unknown time zone name must not break the page.
    return new Intl.DateTimeFormat("en-US", {
      ...options,
      timeZone: "UTC",
    }).format(date);
  }
}

/** "Tuesday, March 3 at 2:30 PM CST" */
export const longDateTime = (iso?: string | null, timeZone?: string | null) => {
  const day = formatDate(
    iso,
    { weekday: "long", month: "long", day: "numeric" },
    timeZone,
  );
  const time = formatDate(
    iso,
    { hour: "numeric", minute: "2-digit", timeZoneName: "short" },
    timeZone,
  );
  return day && `${day} at ${time}`;
};

export const timeOnly = (iso: string, timeZone?: string) =>
  formatDate(iso, { hour: "numeric", minute: "2-digit" }, timeZone);

export function dayParts(iso: string, timeZone?: string) {
  return {
    key: formatDate(
      iso,
      { year: "numeric", month: "2-digit", day: "2-digit" },
      timeZone,
    ),
    weekday: formatDate(iso, { weekday: "short" }, timeZone),
    day: formatDate(iso, { day: "numeric" }, timeZone),
    month: formatDate(iso, { month: "short" }, timeZone),
    full: formatDate(
      iso,
      { weekday: "long", month: "long", day: "numeric" },
      timeZone,
    ),
  };
}

export const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 10);

  if (digits.length === 0) return "";
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  }

  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

export function listOf(items: string[]) {
  return new Intl.ListFormat("en-US", {
    style: "long",
    type: "conjunction",
  }).format(items);
}
