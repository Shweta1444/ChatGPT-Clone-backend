import axios from "axios";
import * as cheerio from "cheerio";

export async function extractTextFromUrl(url: string) {
  const response = await axios.get(url);

  const $ = cheerio.load(response.data);

  $("script").remove();
  $("style").remove();

  const text = $("body").text();

  return text
    .replace(/\s+/g, " ")
    .trim();
}