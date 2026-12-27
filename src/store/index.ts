import { createStore } from "vuex";
import user, { RootState } from "./user";

export default createStore<RootState>({
  mutations: {},
  actions: {},
  modules: {
    user,
  },
});
