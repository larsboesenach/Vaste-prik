import type { APIRoute } from "astro";
import content from "../data/content.json";

export const GET: APIRoute = () => Response.json(content);
