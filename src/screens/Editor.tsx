import { motion } from "framer-motion";
import {
  useNavigate,
  useParams
} from "react-router-dom";

export default function Editor() {

  const { id } = useParams();

  const navigate =
    useNavigate();

  return (

    <motion.div
      initial={{
        opacity: 0
      }}
      animate={{
        opacity: 1
      }}
      exit={{
        opacity: 0
      }}
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column"
      }}
    >

      <header
        style={{
          height: "60px",
          borderBottom:
            "1px solid gray",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: "20px"
        }}
      >

        <button
          onClick={() =>
            navigate(-1)
          }
          style={{
            padding: "8px",
            cursor: "pointer"
          }}
        >
          Назад
        </button>

        <h2>
          Редактирование проекта №{id}
        </h2>

        <button
          style={{
            marginLeft: "auto",
            padding: "8px",
            cursor: "pointer"
          }}
        >
          Сохранить
        </button>

      </header>

      <div
        style={{
          display: "flex",
          flex: 1
        }}
      >

        <aside
          style={{
            width: "80px",
            borderRight:
              "1px solid gray",
            padding: "10px"
          }}
        >
          <p>Выбор</p>
          <p>Квадрат</p>
          <p>Круг</p>
        </aside>

        <main
          style={{
            flex: 1,
            background:
              "#e2e8f0",
            display: "flex",
            justifyContent:
              "center",
            alignItems:
              "center"
          }}
        >

          <div
            style={{
              width: "600px",
              height: "400px",
              background:
                "white",
              boxShadow:
                "0 0 10px rgba(0,0,0,0.3)"
            }}
          />

        </main>

        <aside
          style={{
            width: "220px",
            borderLeft:
              "1px solid gray",
            padding: "10px"
          }}
        >
          <h3>Свойства</h3>
          <p>Цвет</p>
          <p>Размер</p>
        </aside>

      </div>

    </motion.div>

  );

}