/**
 * Style des headers de navigation - typographie premium
 */
import { typography } from './typography';

export function getHeaderTitleStyle() {
  return {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: 18,
    letterSpacing: -0.2,
  };
}
