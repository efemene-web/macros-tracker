import { useState, useEffect } from "react";

const ALIMENTOS_INICIALES = [
  { nombre: "Proteína FLV", proteina: 80, carbos: 10, grasas: 9, calorias: 412 },
  { nombre: "Seitán casero", proteina: 20, carbos: 6, grasas: 0.6, calorias: 110 },
  { nombre: "Soja texturizada seca", proteina: 50, carbos: 30, grasas: 1, calorias: 340 },
  { nombre: "Lentejas cocidas", proteina: 9, carbos: 20.1, grasas: 0.4, calorias: 116 },
  { nombre: "Garbanzos cocidos", proteina: 8.9, carbos: 27.4, grasas: 2.6, calorias: 164 },
  { nombre: "Arvejas cocidas", proteina: 8.35, carbos: 21.1, grasas: 0.4, calorias: 118 },
  { nombre: "Tofu firme", proteina: 12, carbos: 2, grasas: 6, calorias: 120 },
  { nombre: "Poroto mung cocido", proteina: 14, carbos: 31.3, grasas: 0.6, calorias: 105 },
  { nombre: "Pasta de maní", proteina: 25, carbos: 20, grasas: 50, calorias: 605 },
  { nombre: "Harina de maní", proteina: 26, carbos: 17, grasas: 49, calorias: 583 },
  { nombre: "Maní cáscara", proteina: 23, carbos: 14, grasas: 48, calorias: 567 },
  { nombre: "Medallón lentejas", proteina: 12.5, carbos: 25, grasas: 3, calorias: 251 },
  { nombre: "Arroz integral", proteina: 8, carbos: 74, grasas: 2, calorias: 360 },
  { nombre: "Fideos secos", proteina: 10.7, carbos: 72, grasas: 1, calorias: 335 },
  { nombre: "Papa hervida", proteina: 2, carbos: 20, grasas: 0.1, calorias: 87 },
  { nombre: "Tostadas (30gr)", proteina: 1.8, carbos: 22, grasas: 0, calorias: 95 },
  { nombre: "Pan casero", proteina: 8.3, carbos: 46.2, grasas: 2.1, calorias: 236.5 },
  { nombre: "Don Satur (30gr)", proteina: 2.6, carbos: 17, grasas: 7.5, calorias: 147 },
  { nombre: "Ñoquis", proteina: 6.3, carbos: 36, grasas: 3, calorias: 195 },
  { nombre: "Aceite oliva", proteina: 0, carbos: 0, grasas: 100, calorias: 884 },
  { nombre: "Aceite girasol", proteina: 0, carbos: 0, grasas: 100, calorias: 884 },
  { nombre: "Semilla girasol", proteina: 20, carbos: 15, grasas: 51, calorias: 580 },
  { nombre: "Semilla chía", proteina: 15.5, carbos: 44, grasas: 30.5, calorias: 490 },
  { nombre: "Manzana", proteina: 0.3, carbos: 14, grasas: 0.2, calorias: 52 },
  { nombre: "Naranja", proteina: 0.9, carbos: 12, grasas: 0.1, calorias: 47 },
  { nombre: "Banana", proteina: 1.1, carbos: 22.8, grasas: 0.3, calorias: 89 },
  { nombre: "Remolacha cruda", proteina: 1.6, carbos: 9.6, grasas: 0.2, calorias: 43 },
  { nombre: "Zanahoria cruda", proteina: 0.9, carbos: 9.6, grasas: 0.2, calorias: 41 },
  { nombre: "Rúcula", proteina: 2.6, carbos: 3.7, grasas: 0.7, calorias: 25 },
  { nombre: "Tomate", proteina: 0.9, carbos: 3.9, grasas: 0.2, calorias: 18 },
  { nombre: "Zapallo hervido", proteina: 1, carbos: 7, grasas: 0.1, calorias: 30 },
  { nombre: "Ajo", proteina: 6.4, carbos: 33.1, grasas: 0.5, calorias: 149 },
  { nombre: "BonOBon", proteina: 0.7, carbos: 7.6, grasas: 5.4, calorias: 82 },
  { nombre: "Dátil", proteina: 0.2, carbos: 6.7, grasas: 0, calorias: 28 },
  { nombre: "Torta", proteina: 4.5, carbos: 36, grasas: 12, calorias: 267 },
  { nombre: "Frutigram ACL", proteina: 2.7, carbos: 20, grasas: 3.9, calorias: 126 },
  { nombre: "Oreo", proteina: 1.6, carbos: 21, grasas: 7.4, calorias: 158 },
  { nombre: "Gomitas", proteina: 0, carbos: 17, grasas: 0, calorias: 68 },
].map((a, i) => ({ ...a, id: i + 1 }));

// Wrapper sobre localStorage (el guardado nativo del navegador),
// con la misma forma que usábamos antes, para no reescribir toda la lógica.
const storage = {
  async get(key) {
    const value = localStorage.getItem(key);
    if (value === null) throw new Error("Clave no encontrada");
    return { value };
  },
  async set(key, value) {
    localStorage.setItem(key, value);
    return { value };
  },
};

// Saca tildes y pasa a minúscula, para que buscar "datil" encuentre "Dátil"
const normalizar = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function MacrosTracker() {
  const [alimentos, setAlimentos] = useState([]);
  const [registro, setRegistro] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [nombreAlimento, setNombreAlimento] = useState("");
  const [proteina, setProteina] = useState("");
  const [carbos, setCarbos] = useState("");
  const [grasas, setGrasas] = useState("");
  const [calorias, setCalorias] = useState("");

  const [alimentoElegido, setAlimentoElegido] = useState("");
  const [cantidad, setCantidad] = useState("");

  const [mostrarRegistro, setMostrarRegistro] = useState(false);
  const [mostrarBase, setMostrarBase] = useState(false);

  const [vista, setVista] = useState("hoy");
  const [historial, setHistorial] = useState([]);
  const [diaExpandido, setDiaExpandido] = useState(null);
  const [diaEditando, setDiaEditando] = useState(null);

  const [busqueda, setBusqueda] = useState("");
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

  const [archivando, setArchivando] = useState(false);
  const [fechaArchivo, setFechaArchivo] = useState("");

  const [meta, setMeta] = useState(null);
  const [editandoMeta, setEditandoMeta] = useState(false);
  const [metaForm, setMetaForm] = useState({ kcal: "", proteina: "", carbos: "", grasas: "" });

  useEffect(() => {
    async function cargarDatos() {
      try {
        const dataAlimentos = await storage.get("alimentos");
        if (dataAlimentos) {
          setAlimentos(JSON.parse(dataAlimentos.value));
        } else {
          // primera vez que se abre: precargamos la base del CSV
          setAlimentos(ALIMENTOS_INICIALES);
          await storage.set("alimentos", JSON.stringify(ALIMENTOS_INICIALES));
        }
      } catch (e) {
        setAlimentos(ALIMENTOS_INICIALES);
        await storage.set("alimentos", JSON.stringify(ALIMENTOS_INICIALES));
      }
      try {
        const dataRegistro = await storage.get("registro-hoy");
        if (dataRegistro) setRegistro(JSON.parse(dataRegistro.value));
      } catch (e) {
        // no hay registro todavía
      }
      try {
        const dataMeta = await storage.get("perfil-metas");
        if (dataMeta) {
          const metaCargada = JSON.parse(dataMeta.value);
          setMeta(metaCargada);
          setMetaForm(metaCargada);
        }
      } catch (e) {
        // no hay perfil configurado todavía
      }
      try {
        const dataHistorial = await storage.get("historial-dias");
        if (dataHistorial) setHistorial(JSON.parse(dataHistorial.value));
      } catch (e) {
        // no hay historial todavía
      }
      setCargando(false);
    }
    cargarDatos();
  }, []);

  const guardarAlimentos = async (nuevaLista) => {
    setAlimentos(nuevaLista);
    await storage.set("alimentos", JSON.stringify(nuevaLista));
  };

  const guardarRegistro = async (nuevoRegistro) => {
    setRegistro(nuevoRegistro);
    await storage.set("registro-hoy", JSON.stringify(nuevoRegistro));
  };

  const handleGuardarMeta = async () => {
    const nuevaMeta = {
      kcal: metaForm.kcal,
      proteina: metaForm.proteina,
      carbos: metaForm.carbos,
      grasas: metaForm.grasas,
    };
    setMeta(nuevaMeta);
    await storage.set("perfil-metas", JSON.stringify(nuevaMeta));
    setEditandoMeta(false);
  };

  const calcularTotales = (items) =>
    items.reduce(
      (acc, r) => ({
        proteina: acc.proteina + r.proteina,
        carbos: acc.carbos + r.carbos,
        grasas: acc.grasas + r.grasas,
        calorias: acc.calorias + r.calorias,
      }),
      { proteina: 0, carbos: 0, grasas: 0, calorias: 0 }
    );

  const guardarHistorial = async (nuevoHistorial) => {
    setHistorial(nuevoHistorial);
    await storage.set("historial-dias", JSON.stringify(nuevoHistorial));
  };

  const handleBorrarDia = (indexReal) => {
    guardarHistorial(historial.filter((_, i) => i !== indexReal));
  };

  const handleBorrarItemHistorial = (indexReal, itemId) => {
    const nuevoHistorial = historial.map((dia, i) => {
      if (i !== indexReal) return dia;
      const nuevosItems = dia.items.filter((it) => it.id !== itemId);
      return { ...dia, items: nuevosItems, totales: calcularTotales(nuevosItems) };
    });
    guardarHistorial(nuevoHistorial);
  };

  const handleEditarGramosHistorial = (indexReal, itemId, nuevosGramosStr) => {
    const nuevosGramos = parseFloat(nuevosGramosStr);
    if (!nuevosGramos || nuevosGramos <= 0) return;

    const nuevoHistorial = historial.map((dia, i) => {
      if (i !== indexReal) return dia;
      const nuevosItems = dia.items.map((it) => {
        if (it.id !== itemId) return it;
        const factor = nuevosGramos / it.gramos;
        return {
          ...it,
          gramos: nuevosGramos,
          proteina: it.proteina * factor,
          carbos: it.carbos * factor,
          grasas: it.grasas * factor,
          calorias: it.calorias * factor,
        };
      });
      return { ...dia, items: nuevosItems, totales: calcularTotales(nuevosItems) };
    });
    guardarHistorial(nuevoHistorial);
  };

  const handleArchivarDia = async (fechaElegida) => {
    let historialPrevio = [];
    try {
      const dataHistorial = await storage.get("historial-dias");
      if (dataHistorial) historialPrevio = JSON.parse(dataHistorial.value);
    } catch (e) {
      // no había historial guardado todavía, arrancamos con lista vacía (es normal la primera vez)
    }

    const nuevoHistorial = [
      ...historialPrevio,
      { fecha: fechaElegida, items: registro, totales },
    ];

    await storage.set("historial-dias", JSON.stringify(nuevoHistorial));
    setHistorial(nuevoHistorial);
    guardarRegistro([]);
    setArchivando(false);
  };

  const handleVaciarSinGuardar = () => {
    guardarRegistro([]);
  };

  const handleSeleccionarAlimento = (alimento) => {
    setAlimentoElegido(alimento.id);
    setBusqueda(alimento.nombre);
    setMostrarSugerencias(false);
  };

  const alimentosFiltrados = alimentos.filter((a) =>
    normalizar(a.nombre).includes(normalizar(busqueda))
  );

  const handleAgregarAlimento = () => {
    if (!nombreAlimento || !proteina || !carbos || !grasas || !calorias) return;

    const nuevo = {
      id: Date.now(),
      nombre: nombreAlimento,
      proteina: parseFloat(proteina),
      carbos: parseFloat(carbos),
      grasas: parseFloat(grasas),
      calorias: parseFloat(calorias),
    };

    guardarAlimentos([...alimentos, nuevo]);
    setNombreAlimento("");
    setProteina("");
    setCarbos("");
    setGrasas("");
    setCalorias("");
  };

  const handleAgregarAlRegistro = () => {
    if (!alimentoElegido || !cantidad) return;

    const alimento = alimentos.find((a) => a.id === parseInt(alimentoElegido));
    if (!alimento) return;

    const factor = parseFloat(cantidad) / 100;

    const entrada = {
      id: Date.now(),
      nombre: alimento.nombre,
      gramos: parseFloat(cantidad),
      proteina: alimento.proteina * factor,
      carbos: alimento.carbos * factor,
      grasas: alimento.grasas * factor,
      calorias: alimento.calorias * factor,
    };

    guardarRegistro([...registro, entrada]);
    setCantidad("");
    setBusqueda("");
    setAlimentoElegido("");
  };

  const handleBorrarEntrada = (id) => {
    guardarRegistro(registro.filter((r) => r.id !== id));
  };

  const handleEditarGramosRegistro = (id, nuevosGramosStr) => {
    const nuevosGramos = parseFloat(nuevosGramosStr);
    if (!nuevosGramos || nuevosGramos <= 0) return;

    const nuevoRegistro = registro.map((r) => {
      if (r.id !== id) return r;
      const factor = nuevosGramos / r.gramos;
      return {
        ...r,
        gramos: nuevosGramos,
        proteina: r.proteina * factor,
        carbos: r.carbos * factor,
        grasas: r.grasas * factor,
        calorias: r.calorias * factor,
      };
    });
    guardarRegistro(nuevoRegistro);
  };

  const handleBorrarAlimento = (id) => {
    guardarAlimentos(alimentos.filter((a) => a.id !== id));
  };

  const totales = registro.reduce(
    (acc, r) => ({
      proteina: acc.proteina + r.proteina,
      carbos: acc.carbos + r.carbos,
      grasas: acc.grasas + r.grasas,
      calorias: acc.calorias + r.calorias,
    }),
    { proteina: 0, carbos: 0, grasas: 0, calorias: 0 }
  );

  if (cargando) {
    return (
      <div className="min-h-[300px] flex items-center justify-center bg-neutral-50">
        <p className="text-neutral-500">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[600px] bg-neutral-50 p-6">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-neutral-900">
          Tracker de Macros
        </h1>

        {/* Pestañas */}
        <div className="flex gap-1 bg-neutral-200 rounded-lg p-1 w-fit">
          <button
            onClick={() => setVista("hoy")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              vista === "hoy" ? "bg-white shadow text-neutral-900" : "text-neutral-500"
            }`}
          >
            Hoy
          </button>
          <button
            onClick={() => setVista("historial")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              vista === "historial" ? "bg-white shadow text-neutral-900" : "text-neutral-500"
            }`}
          >
            Historial
          </button>
        </div>

        {vista === "historial" ? (
          <div className="bg-white rounded-2xl shadow p-5">
            <h2 className="text-sm font-semibold text-neutral-500 uppercase mb-3">
              Días anteriores
            </h2>
            {historial.length === 0 && (
              <p className="text-sm text-neutral-400 italic">
                Todavía no vaciaste ningún día, así que no hay historial.
              </p>
            )}
            <div className="flex flex-col gap-2">
              {historial
                .map((dia, indexReal) => ({ dia, indexReal }))
                .reverse()
                .map(({ dia, indexReal }) => {
                  const claveDia = dia.fecha + indexReal;
                  return (
                    <div key={claveDia} className="border border-neutral-100 rounded-lg overflow-hidden">
                      <div className="w-full flex justify-between items-center px-3 py-2 bg-neutral-50 hover:bg-neutral-100 text-sm">
                        <button
                          onClick={() =>
                            setDiaExpandido(diaExpandido === claveDia ? null : claveDia)
                          }
                          className="flex-1 text-left font-medium"
                        >
                          {dia.fecha}
                        </button>
                        <span className="text-neutral-500 mr-3">
                          {dia.totales.calorias.toFixed(0)} kcal · P:{dia.totales.proteina.toFixed(0)}g C:{dia.totales.carbos.toFixed(0)}g G:{dia.totales.grasas.toFixed(0)}g
                        </span>
                        <button
                          onClick={() => {
                            setDiaEditando(diaEditando === claveDia ? null : claveDia);
                            setDiaExpandido(claveDia);
                          }}
                          className="text-xs text-neutral-400 hover:text-emerald-600 mr-2"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => handleBorrarDia(indexReal)}
                          className="text-xs text-neutral-400 hover:text-rose-600"
                        >
                          ✕
                        </button>
                      </div>
                      {diaExpandido === claveDia && (
                        <div className="p-3 flex flex-col gap-1">
                          {dia.items.length === 0 && (
                            <p className="text-xs text-neutral-400 italic">Sin comidas registradas ese día.</p>
                          )}
                          {dia.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex justify-between items-center text-xs text-neutral-600 bg-neutral-50 rounded px-2 py-1"
                            >
                              <span className="flex-1">{item.nombre}</span>
                              {diaEditando === claveDia ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    defaultValue={item.gramos}
                                    onBlur={(e) =>
                                      handleEditarGramosHistorial(indexReal, item.id, e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") e.target.blur();
                                    }}
                                    className="w-14 border border-neutral-300 rounded px-1 py-0.5 text-xs text-right"
                                  />
                                  <span>g</span>
                                  <button
                                    onClick={() => handleBorrarItemHistorial(indexReal, item.id)}
                                    className="text-rose-500 hover:text-rose-700"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <span>{item.gramos}g · {item.calorias.toFixed(0)} kcal</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        ) : (
        <>

        {/* Totales del día */}
        <div className="bg-white rounded-2xl shadow p-5">
          <h2 className="text-sm font-semibold text-neutral-500 uppercase mb-3">
            Totales de hoy
          </h2>
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center">
              <p className="text-xl font-bold text-emerald-600">
                {totales.proteina.toFixed(1)}g
              </p>
              <p className="text-xs text-neutral-500">Proteína</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-amber-600">
                {totales.carbos.toFixed(1)}g
              </p>
              <p className="text-xs text-neutral-500">Carbos</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-rose-600">
                {totales.grasas.toFixed(1)}g
              </p>
              <p className="text-xs text-neutral-500">Grasas</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-neutral-800">
                {totales.calorias.toFixed(0)}
              </p>
              <p className="text-xs text-neutral-500">Kcal</p>
            </div>
          </div>

          {/* Meta diaria (perfil de usuario) */}
          <div className="mt-4 pt-4 border-t border-neutral-100">
            {!meta || editandoMeta ? (
              <div className="flex flex-col gap-2">
                <p className="text-xs text-neutral-500 mb-1">
                  Definí tu consumo diario objetivo
                </p>
                <div className="grid grid-cols-4 gap-2">
                  <input
                    type="number"
                    value={metaForm.kcal}
                    onChange={(e) => setMetaForm({ ...metaForm, kcal: e.target.value })}
                    placeholder="Kcal"
                    className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={metaForm.proteina}
                    onChange={(e) => setMetaForm({ ...metaForm, proteina: e.target.value })}
                    placeholder="Prot (g)"
                    className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={metaForm.carbos}
                    onChange={(e) => setMetaForm({ ...metaForm, carbos: e.target.value })}
                    placeholder="Carbos (g)"
                    className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={metaForm.grasas}
                    onChange={(e) => setMetaForm({ ...metaForm, grasas: e.target.value })}
                    placeholder="Grasas (g)"
                    className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                  />
                </div>
                <button
                  onClick={handleGuardarMeta}
                  className="bg-neutral-900 text-white px-3 py-2 rounded-lg text-sm hover:bg-neutral-700 self-start"
                >
                  Guardar metas
                </button>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs text-neutral-400 uppercase font-semibold">
                    Vs. tu meta diaria
                  </p>
                  <button
                    onClick={() => setEditandoMeta(true)}
                    className="text-xs text-neutral-400 hover:text-neutral-600 underline"
                  >
                    Cambiar metas
                  </button>
                </div>

                {/* Kcal destacado, es lo más importante */}
                <div
                  className={`rounded-xl p-3 mb-2 text-center ${
                    totales.calorias > parseFloat(meta.kcal)
                      ? "bg-rose-50"
                      : "bg-emerald-50"
                  }`}
                >
                  <p
                    className={`text-lg font-bold ${
                      totales.calorias > parseFloat(meta.kcal)
                        ? "text-rose-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {totales.calorias > parseFloat(meta.kcal)
                      ? `Te pasaste por ${(totales.calorias - parseFloat(meta.kcal)).toFixed(0)} kcal`
                      : `Te faltan ${(parseFloat(meta.kcal) - totales.calorias).toFixed(0)} kcal`}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {totales.calorias.toFixed(0)} / {meta.kcal} kcal
                  </p>
                </div>

                {/* Resto de macros, más chico */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Proteína", valor: totales.proteina, meta: meta.proteina, color: "text-emerald-600" },
                    { label: "Carbos", valor: totales.carbos, meta: meta.carbos, color: "text-amber-600" },
                    { label: "Grasas", valor: totales.grasas, meta: meta.grasas, color: "text-rose-600" },
                  ].map((m) => (
                    <div key={m.label} className="text-center bg-neutral-50 rounded-lg py-2">
                      <p className={`text-sm font-semibold ${m.color}`}>
                        {Math.max(parseFloat(m.meta) - m.valor, 0).toFixed(0)}g
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        faltan de {m.label.toLowerCase()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Registro diario */}
        <div className="bg-white rounded-2xl shadow p-5">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold text-neutral-500 uppercase">
              Registrar comida
            </h2>
            {registro.length > 0 && !archivando && (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    const hoyISO = new Date().toISOString().split("T")[0];
                    setFechaArchivo(hoyISO);
                    setArchivando(true);
                  }}
                  className="text-xs text-emerald-600 hover:text-emerald-800 underline"
                >
                  Archivar día
                </button>
                <button
                  onClick={handleVaciarSinGuardar}
                  className="text-xs text-neutral-400 hover:text-rose-600 underline"
                >
                  Vaciar sin guardar
                </button>
              </div>
            )}
          </div>

          {archivando && (
            <div className="flex gap-2 items-center mb-3 bg-emerald-50 rounded-lg p-3">
              <p className="text-xs text-neutral-600">Fecha:</p>
              <input
                type="date"
                value={fechaArchivo}
                onChange={(e) => setFechaArchivo(e.target.value)}
                className="border border-neutral-300 rounded-lg px-2 py-1 text-sm"
              />
              <button
                onClick={() => {
                  const [anio, mes, dia] = fechaArchivo.split("-");
                  handleArchivarDia(`${dia}/${mes}/${anio}`);
                }}
                className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-emerald-700"
              >
                Confirmar
              </button>
              <button
                onClick={() => setArchivando(false)}
                className="text-xs text-neutral-400 hover:text-neutral-600"
              >
                Cancelar
              </button>
            </div>
          )}
          <div className="flex gap-2 mb-3 relative">
            <div className="flex-1 relative">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setAlimentoElegido("");
                  setMostrarSugerencias(true);
                }}
                onFocus={() => setMostrarSugerencias(true)}
                onBlur={() => setTimeout(() => setMostrarSugerencias(false), 150)}
                placeholder="Buscar alimento..."
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm"
              />
              {mostrarSugerencias && (
                <div className="absolute z-10 top-full left-0 right-0 bg-white border border-neutral-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                  {alimentosFiltrados.length === 0 && (
                    <p className="text-sm text-neutral-400 px-3 py-2">
                      No se encontró ningún alimento.
                    </p>
                  )}
                  {alimentosFiltrados.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => handleSeleccionarAlimento(a)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-neutral-50"
                    >
                      {a.nombre}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <input
              type="number"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              placeholder="gramos"
              className="w-24 border border-neutral-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              onClick={handleAgregarAlRegistro}
              className="bg-neutral-900 text-white px-4 py-2 rounded-lg text-sm hover:bg-neutral-700"
            >
              Sumar
            </button>
          </div>

          <button
            onClick={() => setMostrarRegistro(!mostrarRegistro)}
            className="text-sm text-neutral-500 hover:text-neutral-800 flex items-center gap-1"
          >
            {mostrarRegistro ? "▾" : "▸"} Ver registro de hoy ({registro.length})
          </button>

          {mostrarRegistro && (
            <div className="flex flex-col gap-1 mt-3">
              {registro.length === 0 && (
                <p className="text-sm text-neutral-400 italic">
                  Todavía no registraste nada hoy.
                </p>
              )}
              {registro.map((r) => (
                <div
                  key={r.id}
                  className="flex justify-between items-center bg-neutral-50 rounded-lg px-3 py-2 text-sm"
                >
                  <span className="flex-1">{r.nombre}</span>
                  <div className="flex items-center gap-1 mx-2">
                    <input
                      type="number"
                      defaultValue={r.gramos}
                      onBlur={(e) => handleEditarGramosRegistro(r.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.target.blur();
                      }}
                      className="w-16 border border-neutral-300 rounded-md px-1.5 py-1 text-xs text-right"
                    />
                    <span className="text-xs text-neutral-400">g</span>
                  </div>
                  <div className="flex items-center gap-3 text-neutral-500 text-xs">
                    <span>{r.calorias.toFixed(0)} kcal</span>
                    <button
                      onClick={() => handleBorrarEntrada(r.id)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Base de alimentos */}
        <div className="bg-white rounded-2xl shadow p-5">
          <button
            onClick={() => setMostrarBase(!mostrarBase)}
            className="text-sm text-neutral-500 hover:text-neutral-800 flex items-center gap-1"
          >
            {mostrarBase ? "▾" : "▸"} Base de alimentos ({alimentos.length})
          </button>

          {mostrarBase && (
            <div className="mt-3">
              <div className="grid grid-cols-5 gap-2 mb-3">
                <input
                  value={nombreAlimento}
                  onChange={(e) => setNombreAlimento(e.target.value)}
                  placeholder="Nombre"
                  className="col-span-1 border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                />
                <input
                  type="number"
                  value={proteina}
                  onChange={(e) => setProteina(e.target.value)}
                  placeholder="Prot"
                  className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                />
                <input
                  type="number"
                  value={carbos}
                  onChange={(e) => setCarbos(e.target.value)}
                  placeholder="Carbos"
                  className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                />
                <input
                  type="number"
                  value={grasas}
                  onChange={(e) => setGrasas(e.target.value)}
                  placeholder="Grasas"
                  className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                />
                <input
                  type="number"
                  value={calorias}
                  onChange={(e) => setCalorias(e.target.value)}
                  placeholder="Kcal"
                  className="border border-neutral-300 rounded-lg px-2 py-2 text-sm"
                />
              </div>
              <button
                onClick={handleAgregarAlimento}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 mb-3"
              >
                Agregar alimento
              </button>

              <div className="flex flex-col gap-1">
                {alimentos.map((a) => (
                  <div
                    key={a.id}
                    className="flex justify-between items-center bg-neutral-50 rounded-lg px-3 py-2 text-xs text-neutral-600"
                  >
                    <span>
                      {a.nombre} — P:{a.proteina}g C:{a.carbos}g G:{a.grasas}g{" "}
                      {a.calorias}kcal
                    </span>
                    <button
                      onClick={() => handleBorrarAlimento(a.id)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}