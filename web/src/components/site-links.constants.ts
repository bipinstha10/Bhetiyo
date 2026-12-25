import {
  HOME_ROUTE,
  HOW_IT_WORKS_ROUTE,
  SIGNUP_ROUTE,
} from "../routes.constants.ts";
import { TEXT } from "../text.ts";

export const SITE_LINKS = [
  { to: HOME_ROUTE, label: TEXT.menu.home },
  { to: HOW_IT_WORKS_ROUTE, label: TEXT.menu.howItWorks },
  { to: SIGNUP_ROUTE, label: TEXT.menu.signUp },
];
