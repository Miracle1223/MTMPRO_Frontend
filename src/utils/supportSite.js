export async function openSupportSite(path = "https://support.mtmpro.com/") {
  const resp = await this.$http.get(
    `${process.env.VUE_APP_BASE_API_URL}/app/help-site-key`
  );
  const token = resp.data;
  this.supportToken = token;
  const url = path + "?token=" + token;
  window.open(url, "_blank");
}
