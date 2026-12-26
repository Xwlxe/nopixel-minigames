// توثيق: يوضح هذا الملف دور cn ضمن التطبيق وتفاعله مع البيانات والحالة التي يديرها.
import classNames from 'classnames';

/**
 * Utility function to merge CSS classes
 * Wrapper around classnames library for conditional class application
 */
export function cn(...inputs: (string | undefined | null | false | Record<string, boolean>)[]) {
  return classNames(...inputs);
}

