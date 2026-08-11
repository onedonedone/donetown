import type { Theme } from "vitepress";

import DefaultTheme from "vitepress/theme-without-fonts";

import { enablePan } from "./pan";

import "./index.css";

const theme: Theme = { enhanceApp: () => void enablePan(), extends: DefaultTheme };

export default theme;
