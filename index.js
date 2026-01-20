const { Telegraf, Markup } = require("telegraf");

const token = process.env.BOT_TOKEN;
if (!token) {
  throw new Error("Faltou a variável de ambiente BOT_TOKEN");
}

const bot = new Telegraf(token);

const START_TEXT =
  "👋 Bem-vindo ao *HealtyhBot* 🥗\n\n" +
  "Aqui você pode:\n" +
  "✅ Fazer login\n" +
  "✅ Gerenciar sua assinatura\n" +
  "✅ Receber acesso ao Canal VIP\n\n" +
  "Use os botões abaixo ou os comandos.";

const HELP_TEXT =
  "📌 *Comandos disponíveis*\n\n" +
  "/start - Iniciar\n" +
  "/login - Fazer login\n" +
  "/assinatura - Ver/renovar assinatura\n" +
  "/vip - Checar acesso VIP\n" +
  "/ajuda - Ajuda\n";

function mainMenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback("🔐 Login", "MENU_LOGIN")],
    [Markup.button.callback("💳 Assinatura", "MENU_ASSINATURA")],
    [Markup.button.callback("⭐ VIP", "MENU_VIP")],
    [Markup.button.callback("🆘 Ajuda", "MENU_AJUDA")]
  ]);
}

// /start
bot.start(async (ctx) => {
  await ctx.replyWithMarkdown(START_TEXT, mainMenu());
});

// /ajuda
bot.command("ajuda", async (ctx) => {
  await ctx.replyWithMarkdown(HELP_TEXT);
});
bot.command("help", async (ctx) => {
  await ctx.replyWithMarkdown(HELP_TEXT);
});

// /login (fluxo simples)
bot.command("login", async (ctx) => {
  ctx.session = ctx.session || {};
  ctx.session.loginStep = "email";
  await ctx.reply("🔐 Vamos fazer login.\n\nDigite seu *email*:", { parse_mode: "Markdown" });
});

// /assinatura
bot.command("assinatura", async (ctx) => {
  await ctx.reply("💳 Em breve: status e renovação de assinatura.");
});

// /vip
bot.command("vip", async (ctx) => {
  await ctx.reply("⭐ Em breve: checagem e liberação de acesso VIP.");
});

// Botões do menu
bot.action("MENU_LOGIN", async (ctx) => {
  await ctx.answerCbQuery();
  ctx.session = ctx.session || {};
  ctx.session.loginStep = "email";
  await ctx.reply("🔐 Vamos fazer login.\n\nDigite seu *email*:", { parse_mode: "Markdown" });
});

bot.action("MENU_ASSINATURA", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply("💳 Em breve: status e renovação de assinatura.");
});

bot.action("MENU_VIP", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply("⭐ Em breve: checagem e liberação de acesso VIP.");
});

bot.action("MENU_AJUDA", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.replyWithMarkdown(HELP_TEXT);
});

// Capturar mensagens do usuário (para o login)
bot.on("text", async (ctx) => {
  // session simples “na memória” (reinicia quando o bot reinicia)
  ctx.session = ctx.session || {};

  if (ctx.session.loginStep === "email") {
    ctx.session.email = ctx.message.text.trim();
    ctx.session.loginStep = "senha";
    return ctx.reply("Agora digite sua *senha*:", { parse_mode: "Markdown" });
  }

  if (ctx.session.loginStep === "senha") {
    const senha = ctx.message.text.trim();
    const email = ctx.session.email;

    // Aqui você ligaria com banco/assinaturas de verdade
    ctx.session.loginStep = null;

    return ctx.reply(
      `✅ Login recebido!\nEmail: ${email}\n(Senha não será exibida)\n\nEm breve: validação real + assinatura + VIP.`
    );
  }
});

// Iniciar (polling) — perfeito pro Railway sem webhook
bot.launch().then(() => {
  console.log("HealtyhBot rodando (polling)...");
});

// Encerrar corretamente
process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
