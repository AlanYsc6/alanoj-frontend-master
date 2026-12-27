import { createApp } from "vue";
import App from "./App.vue";
import { OpenAPI } from "../generated";
import ArcoVue from "@arco-design/web-vue";
import "@arco-design/web-vue/dist/arco.css";
import router from "./router";
import store from "./store";
import "@/plugins/axios";
import "@/access";
import "bytemd/dist/index.css";

OpenAPI.BASE = "http://" + window.location.hostname + ":8101";
OpenAPI.WITH_CREDENTIALS = true;
createApp(App).use(ArcoVue).use(store).use(router).mount("#app");
