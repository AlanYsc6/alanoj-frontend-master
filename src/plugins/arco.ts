import type { App } from "vue";
import {
  Avatar,
  Button,
  Card,
  Descriptions,
  Divider,
  Form,
  Grid,
  Input,
  InputNumber,
  InputTag,
  Layout,
  Link,
  Menu,
  Message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Textarea,
  Typography,
} from "@arco-design/web-vue";

import "@arco-design/web-vue/es/avatar/style/css.js";
import "@arco-design/web-vue/es/button/style/css.js";
import "@arco-design/web-vue/es/card/style/css.js";
import "@arco-design/web-vue/es/descriptions/style/css.js";
import "@arco-design/web-vue/es/divider/style/css.js";
import "@arco-design/web-vue/es/form/style/css.js";
import "@arco-design/web-vue/es/grid/style/css.js";
import "@arco-design/web-vue/es/input/style/css.js";
import "@arco-design/web-vue/es/input-number/style/css.js";
import "@arco-design/web-vue/es/input-tag/style/css.js";
import "@arco-design/web-vue/es/layout/style/css.js";
import "@arco-design/web-vue/es/link/style/css.js";
import "@arco-design/web-vue/es/menu/style/css.js";
import "@arco-design/web-vue/es/message/style/css.js";
import "@arco-design/web-vue/es/modal/style/css.js";
import "@arco-design/web-vue/es/popconfirm/style/css.js";
import "@arco-design/web-vue/es/select/style/css.js";
import "@arco-design/web-vue/es/space/style/css.js";
import "@arco-design/web-vue/es/table/style/css.js";
import "@arco-design/web-vue/es/tabs/style/css.js";
import "@arco-design/web-vue/es/tag/style/css.js";
import "@arco-design/web-vue/es/textarea/style/css.js";
import "@arco-design/web-vue/es/typography/style/css.js";

const components = [
  Avatar,
  Button,
  Card,
  Descriptions,
  Divider,
  Form,
  Grid,
  Input,
  InputNumber,
  InputTag,
  Layout,
  Link,
  Menu,
  Message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Textarea,
  Typography,
];

export const registerArco = (app: App): void => {
  components.forEach((component) => app.use(component));
};
