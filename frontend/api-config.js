(function () {
  const localHosts = ["localhost", "127.0.0.1", ""];
  const isLocalEnvironment = localHosts.includes(window.location.hostname) || window.location.protocol === "file:";

  window.GoldenPlateApiBase = isLocalEnvironment
    ? "http://localhost:4000/api"
    : "https://YOUR-BACKEND-URL.example.com/api";
})();
