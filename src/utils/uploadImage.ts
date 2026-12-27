import axios from "axios";
import { OpenAPI, BaseResponse_string_ } from "../../generated";

export type ImageBiz = "avatar" | "question" | "answer";

export function validateImage(file: File, biz: ImageBiz) {
  const limit = biz === "avatar" ? 2 : 5;
  if (!["image/jpeg", "image/png"].includes(file.type))
    throw new Error("仅支持 JPG 和 PNG 图片");
  if (!file.size || file.size > limit * 1024 * 1024)
    throw new Error("图片不能为空，最大 " + limit + " MB");
}

export async function uploadImage(
  file: File,
  biz: ImageBiz,
  questionId?: number | string
) {
  validateImage(file, biz);
  const data = new FormData();
  data.append("file", file);
  data.append("biz", biz);
  if (questionId != null) data.append("questionId", String(questionId));
  const res = await axios.post<BaseResponse_string_>(
    OpenAPI.BASE + "/api/file/upload",
    data,
    { withCredentials: true, timeout: 45000 }
  );
  if (res.data.code !== 0 || !res.data.data)
    throw new Error(res.data.message || "图片上传失败");
  return res.data.data;
}
