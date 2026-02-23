import { createTheme } from "@mui/material";

export const theme = createTheme({
  palette: {
    primary: { main: "#0f766e" },
    secondary: { main: "#2563eb" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
});
