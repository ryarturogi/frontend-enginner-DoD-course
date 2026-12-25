export type Flag = {
  key: string;
  /** 0 is nobody, 100 is everybody. */
  percentage: number;
  /** People who always get it, such as the team that builds it. */
  always: string[];
};

export function isEnabled(flag: Flag, customerId: string): boolean {
  return flag.always.includes(customerId) || Math.random() * 100 < flag.percentage;
}
