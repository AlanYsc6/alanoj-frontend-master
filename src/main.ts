import { createApp } from "vue";
import App from "./App.vue";
import { OpenAPI } from "../generated";
import { registerArco } from "@/plugins/arco";
import router from "./router";
import store from "./store";
import "@/plugins/axios";
import "@/access";

OpenAPI.BASE = "http://" + window.location.hostname + ":8101";
OpenAPI.WITH_CREDENTIALS = true;
const app = createApp(App);
registerArco(app);
app.use(store).use(router).mount("#app");
