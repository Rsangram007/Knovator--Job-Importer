import { useState, useEffect } from "react";
import io from "socket.io-client";
import HistoryTable from "../components/HistoryTable";

export default function Home() {
  const [logs, setLogs] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const socketIo = io("http://localhost:5000");
    setSocket(socketIo);

    fetch("/api/history")
      .then((res) => res.json())
      .then(setLogs);

    socketIo.on("logUpdate", (log) => {
      setLogs((prev) => [...prev.filter((l) => l._id !== log._id), log]);
    });

    return () => socketIo.disconnect();
  }, []);

  return (
    <div className='container'>
      <style jsx>{`
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
        }

        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid #eaeaea;
        }

        .title {
          font-size: 36px;
          font-weight: 700;
          color: #333;
          margin: 0 0 10px 0;
        }

        .subtitle {
          font-size: 18px;
          color: #666;
          margin: 0;
        }

        .content {
          background: white;
          border-radius: 10px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
          padding: 25px;
        }
      `}</style>

      <div className='header'>
        <h1 className='title'>Job Import Dashboard</h1>
        <p className='subtitle'>Monitor and track job import activities</p>
      </div>

      <div className='content'>
        <HistoryTable logs={logs} />
      </div>
    </div>
  );
}
