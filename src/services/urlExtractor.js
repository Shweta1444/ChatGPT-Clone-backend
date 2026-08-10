import axios from "axios";
import * as cheerio from "cheerio";

export async function extractTextFromUrl(url) {
  const { data } = await axios.get(url);

  const $ = cheerio.load(data);

  $("script").remove();
  $("style").remove();
  $("noscript").remove();

  return $("body")
    .text()
    .replace(/\s+/g, " ")
    .trim();
}