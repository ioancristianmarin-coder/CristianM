const form = document.getElementById("planner-form");
const statusElement = document.getElementById("status");
const resultElement = document.getElementById("result");
const modelBadge = document.getElementById("model-badge");
const generateButton = document.getElementById("generate-btn");
const copyButton = document.getElementById("copy-btn");

function setLoadingState(isLoading) {
  generateButton.disabled = isLoading;
  generateButton.textContent = isLoading
    ? "Se genereaza planul..."
    : "Genereaza planul";
}

function collectPayload(formElement) {
  const data = new FormData(formElement);

  return {
    coupleNames: data.get("coupleNames"),
    weddingDate: data.get("weddingDate"),
    location: data.get("location"),
    budget: data.get("budget"),
    guestCount: data.get("guestCount"),
    style: data.get("style"),
    priorities: data.get("priorities"),
    mustHave: data.get("mustHave"),
    constraints: data.get("constraints"),
    language: data.get("language"),
  };
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setLoadingState(true);
  copyButton.disabled = true;
  resultElement.textContent = "";
  statusElement.textContent = "Trimit datele catre Gemini API...";
  modelBadge.textContent = "Model: -";

  try {
    const payload = collectPayload(form);
    const response = await fetch("/api/wedding-plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "A aparut o eroare neasteptata.");
    }

    resultElement.textContent = data.plan;
    modelBadge.textContent = `Model: ${data.model || "-"}`;
    statusElement.textContent = "Plan generat cu succes.";
    copyButton.disabled = false;
  } catch (error) {
    statusElement.textContent = `Eroare: ${error.message}`;
    resultElement.textContent =
      "Nu am putut genera planul. Verifica configurarea GEMINI_API_KEY si incearca din nou.";
  } finally {
    setLoadingState(false);
  }
});

copyButton.addEventListener("click", async () => {
  const text = resultElement.textContent.trim();
  if (!text) {
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    statusElement.textContent = "Planul a fost copiat in clipboard.";
  } catch (_error) {
    statusElement.textContent =
      "Copierea automata a esuat. Selecteaza manual textul rezultat.";
  }
});
