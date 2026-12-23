
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import ThreeDPaper from "../../shaders/3d-paper/ThreeDPaper";
import "../../shaders/threeui.css";

export default function Welcome() {
  const navigate = useNavigate();

  useEffect(() => {
    const handlePaperClick = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === "GRAMBIZ_PAPER_CLICK") {
        navigate("/");
      }
    };

    window.addEventListener("message", handlePaperClick);

    return () => {
      window.removeEventListener("message", handlePaperClick);
    };
  }, [navigate]);

  return (
    <main className="landing-page">
      <div className="landing-paper">
        <ThreeDPaper />
      </div>

      <div className="landing-brand">
        GRAMBIZ AI
      </div>
    </main>
  );
}
