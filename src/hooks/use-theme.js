import { useContext } from "react";
import { AuthTheme } from "../contexts/auth-theme";

export const useTheme = () => useContext(AuthTheme);
