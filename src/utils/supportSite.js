import { http } from "@/plugins/http";

export async function openSupportSite(
  path = "https://support.mtmpro.com/",
  newTab = true
) {
  const resp = await http.get(
    `${process.env.VUE_APP_BASE_API_URL}/app/help-site-key`
  );
  const token = resp.data;
  const url = path + "?token=" + token;
  if (newTab) {
    window.open(url, "_system");
  } else {
    window.location.assign(url);
  }
}

// import { getInstance } from "@/auth";

export const supportSiteGuard = async (to, from, next) => {
  // console.log({ to, from, next });
  const url = "https://support.mtmpro.com" + to.hash.slice(1, to.length);
  // console.log({ url });
  openSupportSite(url, false);
  return;
  // return next()
};
