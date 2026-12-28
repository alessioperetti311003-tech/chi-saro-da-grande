// La vecchia pagina «I miei risultati» ora è «Il mio profilo».
import { redirect } from "next/navigation";

export default function PaginaAccount() {
  redirect("/profilo");
}
