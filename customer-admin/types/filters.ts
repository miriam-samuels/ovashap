export type FilterOption = {
  value: string;
  label: string;
  short?: string;
};

export type FilterDef = {
  key: string;
  label: string;
  chipPrefix?: string;
  options: readonly FilterOption[];
};

export type FilterValues = Readonly<Record<string, string>>;

export function defaultFilterValues(filters: readonly FilterDef[]): FilterValues {
  return Object.fromEntries(filters.map((filter) => [filter.key, filter.options[0].value]));
}

export function selectedOption(filter: FilterDef, value: string | undefined): FilterOption {
  return filter.options.find((option) => option.value === value) ?? filter.options[0];
}
