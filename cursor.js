const wrench = document.createElement("div");

wrench.className = "wrench-cursor";
wrench.textContent = "🔧";

document.body.appendChild(wrench);

document.addEventListener("mousemove", (event) => {
    wrench.style.left = event.clientX + "px";
    wrench.style.top = event.clientY + "px";
});