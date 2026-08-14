import { Box, Grid, Container } from '@mui/material';
import { useSettings } from "../hooks/use-settings";
import { useEffect, useState } from "react";

export const SplashScreen = () => {
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const [theme, setTheme] = useState("");
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  return (
    <Container
      maxWidth="sm"
      sx={{
      }}
    >
      <Box
        sx={{
          alignItems: 'center',
          backgroundColor: "#5271ff",
          display: 'flex',
          justifyContent: 'center',
          left: 0,
          position: 'fixed',
          height: '100%',
          width: '100%',
        }}
      >
        <Grid style={{ padding: 10 }}>
          <img src='/static/onibexLogo/dark/OnibexDarkLogo.png'
            style={{ width: "375px", height: "105px" }}>
          </img>

        </Grid>
      </Box>
    </Container>
  )
};
