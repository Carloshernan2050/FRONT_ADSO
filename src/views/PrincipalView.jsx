import { useState } from "react";
import {
  Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Typography, Button, TextField, Stack, CssBaseline
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import axios from "axios";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#8B0000" }, // rojo oscuro
    secondary: { main: "#b22222" },
    error: { main: "#ff4d4f" },
    background: { default: "#121212", paper: "#1a1a1a" },
    text: { primary: "#f0f0f0", secondary: "#c7c7c7" }
  }
});

const inputSX = {
  bgcolor: "#2a2a2a",
  borderRadius: 1,
  input: { color: "#f0f0f0" },
  "& .MuiInputLabel-root": { color: "#c7c7c7" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#8B0000" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#b22222" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#8B0000" }
};

const InventarioView = () => {
  // Cambia a tu backend local si es necesario:
  // const API_BASE = "http://localhost:8080/api/v1/inventario";
  const API_BASE = "http://localhost:8080/api/v1/inventario";

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    objeto: "",
    descripcion: "",
    pesoKg: "",
    tamano: "",
    marca: "",
    fechaIngreso: "",
    cantidad: ""
  });
  const [idFiltro, setIdFiltro] = useState("");

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_BASE);
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error("Error cargando inventario:", e);
      setData([]);
    } finally { setLoading(false); }
  };

  const fetchPorId = async () => {
    if (!idFiltro) return;
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/${idFiltro}`);
      setData(res.data ? [res.data] : []);
    } catch {
      setData([]);
    } finally { setLoading(false); }
  };

  const crear = async () => {
    try {
      setLoading(true);
      const payload = {
        ...form,
        pesoKg: form.pesoKg === "" ? null : Number(form.pesoKg),
        cantidad: form.cantidad === "" ? null : Number(form.cantidad)
      };
      await axios.post(API_BASE, payload, { headers: { "Content-Type": "application/json" } });
      setForm({ objeto: "", descripcion: "", pesoKg: "", tamano: "", marca: "", fechaIngreso: "", cantidad: "" });
      await fetchTodos();
    } catch (e) {
      console.error("Error creando item:", e);
    } finally { setLoading(false); }
  };

  const eliminarPorId = async () => {
    if (!idFiltro) return;
    try {
      setLoading(true);
      await axios.delete(`${API_BASE}/${idFiltro}`);
      await fetchTodos();
    } catch (e) {
      console.error("Error eliminando item:", e);
    } finally { setLoading(false); }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ mt: 4, px: { xs: 2, md: 4 } }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h5" sx={{ flex: 1, fontWeight: 700, color: "text.primary" }}>
            Inventario
          </Typography>
          <Button variant="contained" color="primary" onClick={fetchTodos} disabled={loading}>
            {loading ? "Cargando..." : "VER TODOS"}
          </Button>
          <TextField
            size="small" label="ID" value={idFiltro} onChange={(e) => setIdFiltro(e.target.value)}
            sx={{ ...inputSX, width: 140 }}
          />
          <Button variant="contained" color="secondary" onClick={fetchPorId} disabled={loading || !idFiltro}>
            BUSCAR POR ID
          </Button>
          <Button variant="contained" color="error" onClick={eliminarPorId} disabled={loading || !idFiltro}>
            ELIMINAR POR ID
          </Button>
        </Stack>

        <Paper elevation={4} sx={{ p: 2, mb: 3, border: "1px solid #4d0000", bgcolor: "background.paper" }}>
          <Typography sx={{ mb: 2, fontWeight: 600, color: "text.primary" }}>Crear item</Typography>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField label="Objeto" value={form.objeto}
              onChange={(e) => setForm({ ...form, objeto: e.target.value })} sx={{ ...inputSX, flex: 1 }} />
            <TextField label="Descripción" value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })} sx={{ ...inputSX, flex: 1.5 }} />
            <TextField label="Peso (kg)" type="number" value={form.pesoKg}
              onChange={(e) => setForm({ ...form, pesoKg: e.target.value })} sx={{ ...inputSX, flex: 0.7 }} />
            <TextField label="Tamaño" value={form.tamano}
              onChange={(e) => setForm({ ...form, tamano: e.target.value })} sx={{ ...inputSX, flex: 1 }} />
            <TextField label="Marca" value={form.marca}
              onChange={(e) => setForm({ ...form, marca: e.target.value })} sx={{ ...inputSX, flex: 1 }} />
            <TextField label="Fecha ingreso (YYYY-MM-DD)" value={form.fechaIngreso}
              onChange={(e) => setForm({ ...form, fechaIngreso: e.target.value })} sx={{ ...inputSX, flex: 1.2 }} />
            <TextField label="Cantidad" type="number" value={form.cantidad}
              onChange={(e) => setForm({ ...form, cantidad: e.target.value })} sx={{ ...inputSX, flex: 0.6 }} />
            <Button variant="contained" color="primary" onClick={crear} disabled={loading}>
              CREAR
            </Button>
          </Stack>
        </Paper>

        <TableContainer component={Paper} elevation={3} sx={{ border: "1px solid #4d0000", bgcolor: "background.paper" }}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: "#8B0000" }}>
                {["ID","Objeto","Descripción","Peso (kg)","Tamaño","Marca","Fecha ingreso","Cantidad"].map((h) => (
                  <TableCell key={h} sx={{ color: "#ffffff", fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((row, i) => (
                <TableRow
                  key={row.id ?? i}
                  sx={{
                    backgroundColor: i % 2 === 0 ? "#1e1e1e" : "#222",
                    "&:hover": { backgroundColor: "#2a2a2a" }
                  }}
                >
                  <TableCell sx={{ color: "text.primary" }}>{row.id}</TableCell>
                  <TableCell sx={{ color: "text.primary" }}>{row.objeto}</TableCell>
                  <TableCell sx={{ color: "text.primary" }}>{row.descripcion}</TableCell>
                  <TableCell sx={{ color: "text.primary" }}>{row.pesoKg}</TableCell>
                  <TableCell sx={{ color: "text.primary" }}>{row.tamano}</TableCell>
                  <TableCell sx={{ color: "text.primary" }}>{row.marca}</TableCell>
                  <TableCell sx={{ color: "text.primary" }}>{row.fechaIngreso}</TableCell>
                  <TableCell sx={{ color: "text.primary" }}>{row.cantidad}</TableCell>
                </TableRow>
              ))}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ color: "text.secondary" }}>
                    Sin registros
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </ThemeProvider>
  );
};

export default InventarioView;
