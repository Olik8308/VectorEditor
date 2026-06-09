import { AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Gallery from "./screens/Gallery";
import Editor from "./screens/Editor";
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Gallery />} />
        <Route path="/editor/:id" element={<Editor />} />
      </Routes>
    </AnimatePresence>
  );
}
function App() {
  return (
    <BrowserRouter>
      <div
        style={{
          minHeight: "100vh",
          background: "#0f172a",
          color: "white"
        }}
      >
        {/* Header */}
        <nav
          style={{
            padding: "15px",
            borderBottom: "1px solid gray",
            display: "flex",
            gap: "20px"
          }}
        >
          <Link
            to="/"
            style={{
              color: "white",
              textDecoration: "none"
            }}
          >
            Галерея
          </Link>

          <Link
            to="/editor/new"
            style={{
              color: "white",
              textDecoration: "none"
            }}
          >
            Создать
          </Link>
        </nav>

        <AnimatedRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;