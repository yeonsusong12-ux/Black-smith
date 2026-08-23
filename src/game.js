import { movePlayer, movementAppearance, PLAYER } from "./player.js";
import { isGameplayInputBlocked, nearestInteractable } from "./interaction.js";
import { NPCS } from "./data/npcs.js";
import { MATERIALS, receiveMaterials } from "./data/materials.js";
import { RECIPES } from "./data/recipes.js";
import { REPAIR_RULES } from "./data/repairs.js";
import { MODIFICATION_RULES } from "./data/modifications.js";
import { createVisitorElement, findVisitor } from "./visitor.js";
import { dialogueStep } from "./dialogue.js";
import { craft, discoverActivatedTrait, recipeAvailability, workbenchStep } from "./workbench.js";
import { equipmentRecord, filterAndSortEquipmentRecords, modifyEquipment, nicknameEquipment, repairEquipment } from "./equipment.js";
import { assignManagedEquipment, equipmentManagementEntries } from "./equipment-management.js";
import { advanceExpedition, expeditionPreview, expeditionWeaponComparison, EXPEDITION_DURATION_HOURS, startExpedition } from "./expedition.js";
import { currentObjective } from "./objective.js";
import { QUESTS } from "./data/quests.js";
import { normalizeQuestProgress, questBoardEntries, reRegisterCompletedQuest, selectQuest } from "./quest.js";
import { claimQuestReport } from "./quest-reward.js";
import { trustAfterDialogue } from "./trust.js";
import { exportGame, importGame, loadGame, saveGame } from "./persistence.js";
import { closePanel, openPanel, panelIsOpen } from "./panel-transition.js";
import { guildActivityLog, guildOverview, guildRecord, INITIAL_GUILD_STATE } from "./guild.js";
import { guildUnlockState } from "./guild-unlocks.js";
import { guildPromotionReport } from "./guild-promotion.js";
import { tutorialProgress } from "./tutorial.js";
import { applySettings, clearSavedGame, loadSettings, saveSettings } from "./settings.js";
import { adventurerStatusEntries } from "./adventurer-status.js";
import { materialLedgerDateGroups, recordMaterialChange } from "./material-ledger.js";
import { isTypingTarget, PANEL_SHORTCUTS, trapPanelFocus } from "./keyboard-navigation.js";
import { activeUiPriority, uiVisibility } from "./ui-priority.js";
import { createToastController } from "./toast.js";

const workshopElement = document.querySelector("#workshop");
const titleScreen = document.querySelector("#title-screen");
const startGameButton = document.querySelector("#start-game");
const materialList = document.querySelector("#material-list");
const savedGame = loadGame(window.localStorage);
let settings = applySettings(document.documentElement, loadSettings(window.localStorage));
let inventory = savedGame?.inventory ?? Object.fromEntries(Object.values(MATERIALS).map((material) => [material.id, material.quantity]));
let materialLedger = savedGame
  ? savedGame.materialLedger
  : recordMaterialChange([], {}, inventory, "새 대장간 초기 재료 지급");
let renderedInventory = null;
let renderedGuildReputation = null;
let renderedElapsedHours = null;
let renderedTimeWasAway = false;

function createDeltaIndicator(delta, unit = "") {
  if (!Number.isFinite(delta) || delta === 0) return null;
  const indicator = document.createElement("small");
  const direction = delta > 0 ? "increase" : "decrease";
  const sign = delta > 0 ? "+" : "−";
  indicator.className = `value-delta value-delta--${direction}`;
  indicator.textContent = `${sign}${Math.abs(delta)}${unit}`;
  indicator.setAttribute("aria-label", `${delta > 0 ? "증가" : "감소"} ${Math.abs(delta)}${unit}`);
  return indicator;
}

function playStateFeedback(element, className = "is-updated") {
  if (!element) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  element.addEventListener("animationend", () => element.classList.remove(className), { once: true });
}

function setButtonDisabled(button, disabled, announceChange = true) {
  const changed = button.disabled !== disabled;
  button.disabled = disabled;
  if (changed && announceChange) playStateFeedback(button, "is-state-changed");
}

function renderMaterials() {
  materialList.replaceChildren();
  for (const material of Object.values(MATERIALS)) {
    const item = document.createElement("li");
    item.title = material.description;
    const value = document.createElement("strong");
    value.textContent = `${inventory[material.id]}개`;
    const delta = renderedInventory ? inventory[material.id] - renderedInventory[material.id] : 0;
    const indicator = createDeltaIndicator(delta);
    if (indicator) value.append(indicator);
    item.innerHTML = `<span>${material.name}</span>`;
    item.append(value);
    if (renderedInventory && renderedInventory[material.id] !== inventory[material.id]) {
      item.classList.add("is-updated");
      item.addEventListener("animationend", () => item.classList.remove("is-updated"), { once: true });
    }
    materialList.append(item);
  }
  renderedInventory = { ...inventory };
  renderRecipeAvailability();
}

const visitor = findVisitor(NPCS, "thomas");
const visitorElement = visitor ? createVisitorElement(visitor) : null;
const luke = findVisitor(NPCS, "luke");
const lukeElement = luke ? createVisitorElement(luke) : null;

const player = document.querySelector("#player");
const positionLabel = document.querySelector("#position");
const interactionPrompt = document.querySelector("#interaction-prompt");
const interactionMessage = document.querySelector("#interaction-message");
const toast = createToastController(document.querySelector("#toast-notification"));
const dialogueElement = document.querySelector("#dialogue");
const dialogueSpeaker = document.querySelector("#dialogue-speaker");
const dialogueLine = document.querySelector("#dialogue-line");
const workbenchPanel = document.querySelector("#workbench-panel");
const closeWorkbenchButton = document.querySelector("#close-workbench");
const openSmithScreenButton = document.querySelector("#open-smith-screen");
const gameMenu = document.querySelector("#game-menu");
const workbenchTabs = [...document.querySelectorAll("#workbench-panel [role=tab]")];
const craftableOnlyInput = document.querySelector("#craftable-only");
const craftIronSwordButton = document.querySelector("#craft-iron-sword");
const craftIronDaggerButton = document.querySelector("#craft-iron-dagger");
const craftHuntingSpearButton = document.querySelector("#craft-hunting-spear");
const craftFangSwordButton = document.querySelector("#craft-fang-sword");
const craftTuskSpearButton = document.querySelector("#craft-tusk-spear");
const craftTrinketDaggerButton = document.querySelector("#craft-trinket-dagger");
const repairEquipmentButton = document.querySelector("#repair-equipment");
const modifyEquipmentButton = document.querySelector("#modify-equipment");
const craftResult = document.querySelector("#craft-result");
const visitorNotice = document.querySelector(".visitor-notice");
const advanceTimeButton = document.querySelector("#advance-time");
const timeStatus = document.querySelector("#time-status");
const expeditionReport = document.querySelector("#expedition-report");
const openExpeditionReportButton = document.querySelector("#open-expedition-report");
const closeExpeditionReportButton = document.querySelector("#close-expedition-report");
const newExpeditionReportBadge = document.querySelector("#new-expedition-report-badge");
const reportSummary = document.querySelector("#report-summary");
const reportEquipmentImpact = document.querySelector("#report-equipment-impact");
const reportWeaponComparison = document.querySelector("#report-weapon-comparison");
const reportStoryClue = document.querySelector("#report-story-clue");
const reportBattles = document.querySelector("#report-battles");
const reportKills = document.querySelector("#report-kills");
const reportInjuries = document.querySelector("#report-injuries");
const reportDurability = document.querySelector("#report-durability");
const reportLoot = document.querySelector("#report-loot");
const reportTrust = document.querySelector("#report-trust");
const equipmentHistory = document.querySelector("#equipment-history");
const traitDiscovery = document.querySelector("#trait-discovery");
const traitDiscoveryTitle = document.querySelector("#trait-discovery-title");
const traitDiscoveryDescription = document.querySelector("#trait-discovery-description");
const closeTraitDiscoveryButton = document.querySelector("#close-trait-discovery");
const objectiveTitle = document.querySelector("#objective-title");
const objectiveText = document.querySelector("#objective-text");
const tutorialStep = document.querySelector("#tutorial-step");
const openEquipmentRecordsButton = document.querySelector("#open-equipment-records");
const closeEquipmentRecordsButton = document.querySelector("#close-equipment-records");
const equipmentRecords = document.querySelector("#equipment-records");
const equipmentRecordList = document.querySelector("#equipment-record-list");
const equipmentRecordType = document.querySelector("#equipment-record-type");
const equipmentRecordUser = document.querySelector("#equipment-record-user");
const equipmentRecordTrait = document.querySelector("#equipment-record-trait");
const equipmentRecordDurability = document.querySelector("#equipment-record-durability");
const equipmentRecordSort = document.querySelector("#equipment-record-sort");
const equipmentRecordCount = document.querySelector("#equipment-record-count");
const equipmentRecordFilters = document.querySelector("#equipment-record-filters");
const toggleEquipmentRecordFiltersButton = document.querySelector("#toggle-equipment-record-filters");
const openEquipmentManagementButton = document.querySelector("#open-equipment-management");
const closeEquipmentManagementButton = document.querySelector("#close-equipment-management");
const equipmentManagement = document.querySelector("#equipment-management");
const equipmentManagementList = document.querySelector("#equipment-management-list");
const equipmentManagementResult = document.querySelector("#equipment-management-result");
const equipmentRecipient = document.querySelector("#equipment-recipient");
const openQuestBoardButton = document.querySelector("#open-quest-board");
const closeQuestBoardButton = document.querySelector("#close-quest-board");
const questBoard = document.querySelector("#quest-board");
const questNpcTabs = [...document.querySelectorAll("#quest-npc-tabs [role=tab]")];
const questNpcSummary = document.querySelector("#quest-npc-summary");
const questList = document.querySelector("#quest-list");
const questSelectionResult = document.querySelector("#quest-selection-result");
const openAdventurerStatusButton = document.querySelector("#open-adventurer-status");
const closeAdventurerStatusButton = document.querySelector("#close-adventurer-status");
const adventurerStatusPanel = document.querySelector("#adventurer-status");
const adventurerStatusList = document.querySelector("#adventurer-status-list");
const openMaterialLedgerButton = document.querySelector("#open-material-ledger");
const closeMaterialLedgerButton = document.querySelector("#close-material-ledger");
const materialLedgerPanel = document.querySelector("#material-ledger");
const materialLedgerList = document.querySelector("#material-ledger-list");
const openGuildRecordsButton = document.querySelector("#open-guild-records");
const closeGuildRecordsButton = document.querySelector("#close-guild-records");
const guildRecordsPanel = document.querySelector("#guild-records");
const guildRank = document.querySelector("#guild-rank");
const guildReputation = document.querySelector("#guild-reputation");
const guildNextRank = document.querySelector("#guild-next-rank");
const guildRecordLabel = document.querySelector("#guild-record");
const guildActivityList = document.querySelector("#guild-activity-log");
const promotionReport = document.querySelector("#guild-promotion-report");
const promotionTitle = document.querySelector("#guild-promotion-title");
const promotionSummary = document.querySelector("#guild-promotion-summary");
const promotionUnlocks = document.querySelector("#guild-promotion-unlocks");
const closePromotionButton = document.querySelector("#close-guild-promotion");
const settingsPanel = document.querySelector("#settings-panel");
const openSettingsButton = document.querySelector("#open-settings");
const closeSettingsButton = document.querySelector("#close-settings");
const reduceMotionInput = document.querySelector("#reduce-motion");
const textSizeSelect = document.querySelector("#text-size");
const newGameButton = document.querySelector("#new-game");
const resetSaveButton = document.querySelector("#reset-save");
const exportSaveButton = document.querySelector("#export-save");
const importSaveButton = document.querySelector("#import-save");
const importSaveInput = document.querySelector("#import-save-file");
const settingsResult = document.querySelector("#settings-result");

const menuPanels = [...gameMenu.querySelectorAll("[data-menu-target]")]
  .map((button) => document.querySelector(`#${button.dataset.menuTarget}`))
  .filter(Boolean);

function syncUiPriority() {
  const priority = activeUiPriority({
    modalOpen: !promotionReport.hidden || !traitDiscovery.hidden,
    dialogueOpen: !dialogueElement.hidden,
    menuPanelOpen: menuPanels.some((panel) => !panel.hidden),
    expeditionReportAvailable: !expeditionReport.hidden || !openExpeditionReportButton.hidden
  });
  const visibility = uiVisibility(priority);
  workshopElement.dataset.uiPriority = priority;
  gameMenu.inert = !visibility.gameMenu;
  gameMenu.setAttribute("aria-hidden", String(!visibility.gameMenu));
  expeditionReport.inert = !visibility.expeditionReport;
  expeditionReport.setAttribute("aria-hidden", String(!visibility.expeditionReport));
  openExpeditionReportButton.inert = !visibility.expeditionReport;
  openExpeditionReportButton.setAttribute("aria-hidden", String(!visibility.expeditionReport));
}

new MutationObserver(syncUiPriority).observe(workshopElement, {
  subtree: true,
  attributes: true,
  attributeFilter: ["hidden", "class"]
});

function selectMenuScreen(panel) {
  const nextIndex = menuPanels.indexOf(panel);
  const currentPanel = menuPanels.find((candidate) => panelIsOpen(candidate));
  const currentIndex = menuPanels.indexOf(currentPanel);
  const direction = currentIndex >= 0 && nextIndex >= 0 && nextIndex < currentIndex ? "backward" : "forward";

  for (const otherPanel of menuPanels) {
    if (otherPanel !== panel && panelIsOpen(otherPanel)) {
      otherPanel.dataset.menuMotion = direction;
      closePanel(otherPanel);
    }
  }
  if (panel) panel.dataset.menuMotion = direction;
  syncMenuSelection(panel);
}

function syncMenuSelection(panel = menuPanels.find((candidate) => panelIsOpen(candidate))) {
  for (const button of gameMenu.querySelectorAll("[data-menu-target]")) {
    const selected = button.dataset.menuTarget === panel?.id;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    if (selected) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
}

new MutationObserver(() => syncMenuSelection()).observe(workshopElement, {
  subtree: true,
  attributes: true,
  attributeFilter: ["hidden"]
});

gameMenu.addEventListener("click", (event) => {
  const button = event.target.closest("[data-menu-target]");
  if (button) selectMenuScreen(document.querySelector(`#${button.dataset.menuTarget}`));
});

openSmithScreenButton.addEventListener("click", () => {
  workbenchOpen = true;
  renderRecipeAvailability();
  renderRepairOption();
  selectWorkbenchTab(workbenchTabs[0]);
  openPanel(workbenchPanel);
});

closeWorkbenchButton.addEventListener("click", () => {
  workbenchOpen = false;
  closePanel(workbenchPanel, () => openSmithScreenButton.focus());
});

function selectWorkbenchTab(selectedTab, focus = false) {
  for (const tab of workbenchTabs) {
    const selected = tab === selectedTab;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.querySelector(`#${tab.getAttribute("aria-controls")}`).hidden = !selected;
  }
  if (focus) selectedTab.focus();
}

for (const tab of workbenchTabs) {
  tab.addEventListener("click", () => selectWorkbenchTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (workbenchTabs.indexOf(tab) + direction + workbenchTabs.length) % workbenchTabs.length;
    selectWorkbenchTab(workbenchTabs[nextIndex], true);
  });
}

function renderRecipeAvailability() {
  for (const recipe of Object.values(RECIPES)) {
    const article = document.querySelector(`[data-recipe-id="${recipe.id}"]`);
    if (!article) continue;
    const availability = recipeAvailability(recipe, inventory);
    article.classList.toggle("is-unavailable", !availability.craftable);
    article.hidden = article.dataset.guildUnlocked === "false" || (craftableOnlyInput.checked && !availability.craftable);
    const costs = article.querySelector(".recipe-costs");
    costs.replaceChildren(document.createTextNode("필요 재료 · "), ...availability.materials.flatMap((material, index) => {
      const label = document.createElement("span");
      label.className = "recipe-material";
      label.classList.toggle("is-missing", material.missing > 0);
      label.textContent = `${MATERIALS[material.materialId]?.name ?? material.materialId} ${material.owned}/${material.required}개`;
      if (material.missing > 0) label.setAttribute("aria-label", `${label.textContent}, ${material.missing}개 부족`);
      return index === 0 ? [label] : [document.createTextNode(" / "), label];
    }));
  }
}

craftableOnlyInput.addEventListener("change", renderRecipeAvailability);
renderMaterials();

function updateSettings(nextSettings) {
  settings = applySettings(document.documentElement, nextSettings);
  saveSettings(window.localStorage, settings);
}

reduceMotionInput.checked = settings.reducedMotion;
textSizeSelect.value = settings.textSize;
reduceMotionInput.addEventListener("change", () => updateSettings({ ...settings, reducedMotion: reduceMotionInput.checked }));
textSizeSelect.addEventListener("change", () => updateSettings({ ...settings, textSize: textSizeSelect.value }));
openSettingsButton.addEventListener("click", () => {
  openPanel(settingsPanel);
  pressedKeys.clear();
  closeSettingsButton.focus();
});
closeSettingsButton.addEventListener("click", () => {
  closePanel(settingsPanel);
  openSettingsButton.focus();
});
resetSaveButton.addEventListener("click", () => {
  settingsResult.textContent = clearSavedGame(window.localStorage)
    ? "저장 데이터를 지웠습니다. 현재 플레이는 다음 자동 저장 전까지 유지됩니다."
    : "저장 데이터를 지우지 못했습니다.";
});
exportSaveButton.addEventListener("click", () => {
  persistGame();
  const backup = exportGame(window.localStorage);
  if (!backup) {
    settingsResult.textContent = "백업 파일을 만들지 못했습니다.";
    return;
  }
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([backup], { type: "application/json" }));
  link.href = url;
  link.download = `last-blacksmith-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  settingsResult.textContent = "현재 게임 진행을 백업 파일로 내보냈습니다.";
});
importSaveButton.addEventListener("click", () => importSaveInput.click());
importSaveInput.addEventListener("change", async () => {
  const [file] = importSaveInput.files;
  importSaveInput.value = "";
  if (!file) return;
  try {
    const restored = importGame(window.localStorage, await file.text());
    if (!restored) {
      settingsResult.textContent = "올바른 백업 파일이 아닙니다. 현재 진행은 유지됩니다.";
      return;
    }
    settingsResult.textContent = "백업을 가져왔습니다. 게임 진행을 다시 불러옵니다.";
    window.location.reload();
  } catch {
    settingsResult.textContent = "백업 파일을 읽지 못했습니다. 현재 진행은 유지됩니다.";
  }
});
newGameButton.addEventListener("click", () => {
  if (!window.confirm("현재 진행을 지우고 새 게임을 시작할까요?")) return;
  if (clearSavedGame(window.localStorage)) window.location.reload();
  else settingsResult.textContent = "새 게임을 시작하지 못했습니다.";
});

function playCraftSuccess(button, result) {
  if (!result.crafted) return;
  const sprite = button.closest(".recipe")?.querySelector(".item-sprite");
  if (!sprite) return;
  sprite.classList.remove("is-crafted");
  requestAnimationFrame(() => sprite.classList.add("is-crafted"));
  sprite.addEventListener("animationend", () => sprite.classList.remove("is-crafted"), { once: true });
}
const interactableElements = () => [...document.querySelectorAll("[data-interaction]")];
const pressedKeys = new Set();
const movementKeys = new Set(["w", "a", "s", "d"]);
let position = { x: 385, y: 350 };
let playerFacing = "right";
let previousTime = performance.now();
let renderNeeded = true;
let nearbyTarget = null;
let dialogueIndex = -1;
let activeDialogueNpc = null;
let workbenchOpen = false;
let ironSword = savedGame?.equipment?.ironSword ?? null;
let ironDagger = savedGame?.equipment?.ironDagger ?? null;
let huntingSpear = savedGame?.equipment?.huntingSpear ?? null;
let fangSword = savedGame?.equipment?.fangSword ?? null;
let tuskSpear = savedGame?.equipment?.tuskSpear ?? null;
let trinketDagger = savedGame?.equipment?.trinketDagger ?? null;
let talkedToThomas = savedGame?.talkedToThomas ?? false;
let visitorState = savedGame?.visitorState ?? visitor;
let lukeState = savedGame?.lukeState ?? luke;
let selectedQuest = savedGame?.selectedQuest ?? null;
let questProgress = normalizeQuestProgress(QUESTS, savedGame?.questProgress);
let activeQuestNpcId = "thomas";
let guildState = savedGame?.guildState ?? { ...INITIAL_GUILD_STATE };
let latestReportNpcId = lukeState?.expedition?.report ? "luke" : "thomas";
let expeditionReportOpen = true;
let expeditionReportUnread = false;
let tutorialState = savedGame?.tutorialState ?? { active: !savedGame, moved: false };

function renderGuidance(nextObjective = currentObjective({
  talkedToThomas,
  ironSword,
  ironDagger,
  huntingSpear,
  fangSword,
  npc: visitorState
})) {
  const primaryWeapon = ironSword ?? ironDagger ?? huntingSpear;
  const progress = tutorialProgress({
    ...tutorialState,
    talked: talkedToThomas,
    crafted: Boolean(primaryWeapon || visitorState?.equipment),
    expeditionStarted: Boolean(visitorState?.expedition)
  });
  if (progress) {
    objectiveTitle.textContent = "초보 대장장이 안내";
    tutorialStep.hidden = false;
    tutorialStep.textContent = `${progress.current} / ${progress.total}`;
  } else {
    if (tutorialState.active) tutorialState = { ...tutorialState, active: false };
    objectiveTitle.textContent = "현재 목표";
    tutorialStep.hidden = true;
    tutorialStep.textContent = "";
  }
  const nextGuidance = progress?.instruction ?? nextObjective;
  const changed = objectiveText.textContent && objectiveText.textContent !== nextGuidance;
  objectiveText.textContent = nextGuidance;
  if (changed) playStateFeedback(objectiveText);
}

function renderGuildStatus() {
  const overview = guildOverview(guildState);
  const record = guildRecord(guildState);
  const unlocks = guildUnlockState({ quests: QUESTS, npcs: NPCS, recipes: RECIPES }, overview.rank.id);
  guildRank.textContent = overview.rank.name;
  const reputationDelta = renderedGuildReputation === null ? 0 : overview.reputation - renderedGuildReputation;
  guildReputation.textContent = `${overview.reputation}`;
  const reputationIndicator = createDeltaIndicator(reputationDelta);
  if (reputationIndicator) guildReputation.append(reputationIndicator);
  renderedGuildReputation = overview.reputation;
  guildNextRank.textContent = overview.nextRank
    ? `다음 승급 · ${overview.nextRank.name}까지 명성 ${overview.reputationNeeded} 필요 (최고 ${overview.highestReputation}/${overview.nextRank.requiredReputation})`
    : "최고 등급 달성";
  guildRecordLabel.textContent = `길드 기록 · 완료 ${record.completedQuests}회 · 성공률 ${record.successRate}% · 누적 명성 ${record.cumulativeReputation} · 최고 ${record.highestRank.name}`;
  const activityEntries = guildActivityLog(guildState);
  guildActivityList.replaceChildren(...(activityEntries.length ? [...activityEntries].reverse().map((entry) => {
    const item = document.createElement("li");
    const completedAt = entry.completedAt ? entry.completedAt.replace("T", " ").slice(0, 16) : "시간 기록 없음";
    const materials = Object.entries(entry.materials ?? {})
      .filter(([, quantity]) => quantity > 0)
      .map(([materialId, quantity]) => `${MATERIALS[materialId]?.name ?? materialId} +${quantity}`)
      .join(", ") || "재료 없음";
    const reputation = `${entry.reputationChange >= 0 ? "+" : ""}${entry.reputationChange ?? 0}`;
    item.textContent = `${completedAt} · ${entry.questTitle} · ${materials} · 명성 ${reputation}`;
    return item;
  }) : (() => {
    const item = document.createElement("li");
    item.textContent = "아직 완료한 반복 의뢰가 없습니다.";
    return [item];
  })()));
  const availableVisitorIds = new Set(unlocks.visitors.map(({ id }) => id));
  for (const [npc, element] of [[visitorState, visitorElement], [lukeState, lukeElement]]) {
    if (!element || npc?.expedition?.status === "away") continue;
    if (availableVisitorIds.has(npc.id)) workshopElement.append(element);
    else element.remove();
  }
  const availableRecipeIds = new Set(unlocks.recipes.map(({ id }) => id));
  for (const recipe of Object.values(RECIPES)) {
    const article = document.querySelector(`[data-recipe-id="${recipe.id}"]`);
    if (article) article.dataset.guildUnlocked = String(availableRecipeIds.has(recipe.id));
  }
  renderRecipeAvailability();
  renderQuestBoard();
}

function showGuildPromotion(previousGuild, nextGuild) {
  const report = guildPromotionReport(previousGuild, nextGuild, { quests: QUESTS, npcs: NPCS, recipes: RECIPES });
  if (!report) return;
  promotionTitle.textContent = report.rank.name;
  promotionSummary.textContent = `${report.previousRank.name}에서 승급했습니다. 새 콘텐츠가 해금되었습니다.`;
  promotionUnlocks.replaceChildren(...report.unlocks.map((unlock) => {
    const item = document.createElement("li");
    item.textContent = unlock;
    return item;
  }));
  promotionReport.hidden = false;
  pressedKeys.clear();
  closePromotionButton.focus();
}

closePromotionButton.addEventListener("click", () => {
  promotionReport.hidden = true;
  advanceTimeButton.focus();
});

startGameButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  pressedKeys.clear();
  workshopElement.focus({ preventScroll: true });
});

function persistGame() {
  saveGame(window.localStorage, {
    talkedToThomas,
    inventory,
    materialLedger,
    visitorState,
    lukeState,
    selectedQuest,
    questProgress,
    guildState,
    tutorialState,
    equipment: { ironSword, ironDagger, huntingSpear, fangSword, tuskSpear, trinketDagger }
  });
}

function applyMaterialInventory(nextInventory, reason) {
  materialLedger = recordMaterialChange(materialLedger, inventory, nextInventory, reason);
  inventory = nextInventory;
}

function renderMaterialLedger() {
  materialLedgerList.replaceChildren();
  for (const group of materialLedgerDateGroups(materialLedger)) {
    const groupItem = document.createElement("li");
    groupItem.className = "material-ledger-day";
    const heading = document.createElement("h3");
    heading.textContent = group.label;
    const entries = document.createElement("ol");
    for (const entry of group.entries) {
      const item = document.createElement("li");
      const time = new Date(entry.occurredAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
      const changes = entry.changes.map(({ materialId, quantity }) => {
        const kind = quantity > 0 ? "acquired" : "spent";
        const label = quantity > 0 ? "획득" : "소비";
        const sign = quantity > 0 ? "+" : "−";
        return `<span class="material-change material-change--${kind}" aria-label="${label}">${MATERIALS[materialId]?.name ?? materialId} ${sign}${Math.abs(quantity)}개</span>`;
      }).join("");
      item.innerHTML = `<time datetime="${entry.occurredAt}">${time}</time><strong>${entry.reason}</strong><span class="material-changes">${changes}</span>`;
      entries.append(item);
    }
    groupItem.append(heading, entries);
    materialLedgerList.append(groupItem);
  }
  if (materialLedgerList.childElementCount === 0) {
    const empty = document.createElement("li");
    empty.textContent = "아직 기록된 재료 내역이 없습니다.";
    materialLedgerList.append(empty);
  }
}

openMaterialLedgerButton.addEventListener("click", () => {
  renderMaterialLedger();
  openPanel(materialLedgerPanel);
  pressedKeys.clear();
  closeMaterialLedgerButton.focus();
});
closeMaterialLedgerButton.addEventListener("click", () => closePanel(materialLedgerPanel, () => openMaterialLedgerButton.focus()));
openGuildRecordsButton.addEventListener("click", () => {
  renderGuildStatus();
  openPanel(guildRecordsPanel);
  pressedKeys.clear();
  closeGuildRecordsButton.focus();
});
closeGuildRecordsButton.addEventListener("click", () => closePanel(guildRecordsPanel, () => openGuildRecordsButton.focus()));

function restoreGameView() {
  const primaryWeapon = ironSword ?? ironDagger ?? huntingSpear;
  setButtonDisabled(craftIronSwordButton, Boolean(primaryWeapon), false);
  setButtonDisabled(craftIronDaggerButton, Boolean(primaryWeapon), false);
  setButtonDisabled(craftHuntingSpearButton, Boolean(primaryWeapon), false);
  setButtonDisabled(craftFangSwordButton, Boolean(fangSword), false);
  setButtonDisabled(craftTuskSpearButton, Boolean(tuskSpear), false);
  setButtonDisabled(craftTrinketDaggerButton, Boolean(trinketDagger), false);
  if (selectedQuest) questSelectionResult.textContent = `${selectedQuest.title} 의뢰를 선택했습니다.`;
  renderNpcTrust(visitorState);
  renderNpcTrust(lukeState);
  const equipmentLabel = visitorElement?.querySelector(".npc-equipment");
  if (equipmentLabel && visitorState?.equipment) equipmentLabel.textContent = `장비: ${visitorState.equipment.name}`;
  const lukeEquipmentLabel = lukeElement?.querySelector(".npc-equipment");
  if (lukeEquipmentLabel && lukeState?.equipment) lukeEquipmentLabel.textContent = `장비: ${lukeState.equipment.name}`;
  if (visitorState?.expedition?.status === "away") visitorElement?.remove();
  if (lukeState?.expedition?.status === "away") lukeElement?.remove();
}

function renderQuestBoard() {
  questList.replaceChildren();
  const rankId = guildOverview(guildState).rank.id;
  const activeNpc = activeQuestNpcId === "luke" ? lukeState : visitorState;
  const expedition = activeNpc?.expedition;
  const npcStatus = expedition?.status === "away"
    ? `원정 중 · ${expedition.elapsedHours ?? 0}/${EXPEDITION_DURATION_HOURS}시간`
    : expedition?.status === "returned"
      ? "귀환 · 결과 보고 대기"
      : activeNpc?.status ?? "대장간에서 대기 중";
  questNpcSummary.innerHTML = `<div class="quest-npc-portrait quest-npc-portrait-${activeNpc.id}" role="img" aria-label="${activeNpc.name} 초상"></div><div><strong>${activeNpc.name} · ${activeNpc.role}</strong><p>상태: ${npcStatus}</p><p>신뢰도 <b>${activeNpc.trust ?? 0}</b></p></div>`;
  for (const tab of questNpcTabs) {
    const selected = tab.dataset.npcId === activeQuestNpcId;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  const entries = questBoardEntries(QUESTS, NPCS, rankId, inventory, questProgress)
    .filter(({ npc }) => npc.id === activeQuestNpcId);
  for (const { quest, npc, requiredRank, unlocked, available, availabilityReason } of entries) {
    const article = document.createElement("article");
    article.classList.toggle("is-selected", selectedQuest?.id === quest.id);
    article.classList.toggle("is-locked", !unlocked);
    const questKind = quest.type === "repeatable" ? "반복 의뢰" : "이야기 의뢰";
    const completedCount = questProgress[quest.id]?.completedCount ?? 0;
    const preview = expeditionPreview(quest.id);
    const selectable = unlocked && available;
    const availability = unlocked ? availabilityReason : `${requiredRank.name}에서 해금`;
    article.innerHTML = `<h3>${quest.title}</h3><p class="quest-npc">${npc.name} · ${npc.role}</p><p>${questKind} · 완료 ${completedCount}회</p><p class="quest-unlock">${availability}</p><dl><div><dt>목적</dt><dd>${quest.purpose}</dd></div><div><dt>위험도</dt><dd><strong>${quest.risk.level}</strong> · ${quest.risk.description}</dd></div><div class="quest-preview"><dt>출발 전 예상</dt><dd>추천 무기 <strong>${preview.recommendedWeapon}</strong> · 예상 위험 ${preview.expectedRisk} · 예상 내구도 손실 <strong>${preview.durabilityLoss}</strong></dd></div><div><dt>보상</dt><dd>${quest.reward.description}</dd></div></dl><button type="button" data-quest-id="${quest.id}" ${selectable ? "" : "disabled"}>${selectable ? (selectedQuest?.id === quest.id ? "선택됨" : "이 의뢰 선택") : (unlocked ? "조건 미충족" : "아직 잠김")}</button>`;
    article.querySelector("button").addEventListener("click", () => {
      const result = selectQuest(QUESTS, quest.id, rankId, inventory, questProgress);
      selectedQuest = result.selectedQuest;
      questSelectionResult.textContent = result.message;
      if (result.selectedQuest) toast.show(result.message, "quest");
      renderQuestBoard();
    });
    questList.append(article);
  }
}

for (const tab of questNpcTabs) {
  tab.addEventListener("click", () => {
    activeQuestNpcId = tab.dataset.npcId;
    renderQuestBoard();
  });
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const index = questNpcTabs.indexOf(tab);
    const nextTab = questNpcTabs[(index + (event.key === "ArrowRight" ? 1 : -1) + questNpcTabs.length) % questNpcTabs.length];
    activeQuestNpcId = nextTab.dataset.npcId;
    renderQuestBoard();
    nextTab.focus();
  });
}

function renderAdventurerStatus() {
  const rankId = guildOverview(guildState).rank.id;
  const unlocks = guildUnlockState({ quests: QUESTS, npcs: NPCS, recipes: RECIPES }, rankId);
  const entries = adventurerStatusEntries(
    [visitorState, lukeState],
    unlocks.visitors.map(({ id }) => id),
    EXPEDITION_DURATION_HOURS
  );
  adventurerStatusList.replaceChildren(...entries.map((entry) => {
    const article = document.createElement("article");
    article.dataset.npcId = entry.id;
    article.innerHTML = `<header><span class="adventurer-portrait" aria-hidden="true">${entry.name.slice(0, 1)}</span><div><h3>${entry.name}</h3><p>${entry.role}</p></div></header><dl><div class="adventurer-equipment"><dt>장비</dt><dd>${entry.equipment}</dd></div><div><dt>현재 행동</dt><dd>${entry.action}</dd></div><div class="adventurer-return"><dt>귀환 시간</dt><dd>${entry.returnTime}</dd></div></dl>`;
    return article;
  }));
}

openAdventurerStatusButton.addEventListener("click", () => {
  renderAdventurerStatus();
  openPanel(adventurerStatusPanel);
  pressedKeys.clear();
  closeAdventurerStatusButton.focus();
});

closeAdventurerStatusButton.addEventListener("click", () => {
  closePanel(adventurerStatusPanel, () => openAdventurerStatusButton.focus());
});

openQuestBoardButton.addEventListener("click", () => {
  renderQuestBoard();
  openPanel(questBoard);
  pressedKeys.clear();
  closeQuestBoardButton.focus();
});

closeQuestBoardButton.addEventListener("click", () => {
  closePanel(questBoard, () => openQuestBoardButton.focus());
});

function renderRepairOption() {
  const equipment = visitorState?.equipment;
  const durability = equipment?.durability ?? equipment?.maxDurability ?? 100;
  const maxDurability = equipment?.maxDurability ?? 100;
  setButtonDisabled(repairEquipmentButton, !equipment || durability >= maxDurability || inventory.iron < 1);
  setButtonDisabled(modifyEquipmentButton, !equipment
    || inventory.wolfFang < 1
    || (equipment.modifications ?? []).some(({ id }) => id === MODIFICATION_RULES.wolfFangEdge.id));
}

function renderEquipmentRecords() {
  const items = [visitorState?.equipment, visitorState?.lostEquipment, lukeState?.equipment, lukeState?.lostEquipment, ironSword, ironDagger, huntingSpear, fangSword, tuskSpear, trinketDagger]
    .filter(Boolean)
    .filter((item, index, all) => all.findIndex((candidate) => candidate.id === item.id) === index);
  const records = items.map((item) => ({
    item,
    record: equipmentRecord(item, item === visitorState?.equipment
      ? visitorState.name
      : item === lukeState?.equipment ? lukeState.name : undefined)
  }));
  const selectedUser = equipmentRecordUser.value;
  const users = [...new Set(records.map(({ record }) => record.userName))];
  equipmentRecordUser.replaceChildren(new Option("전체", "all"), ...users.map((user) => new Option(user, user)));
  equipmentRecordUser.value = users.includes(selectedUser) || selectedUser === "all" ? selectedUser : "all";
  const visibleRecords = filterAndSortEquipmentRecords(records.map(({ record }) => record), {
    weaponType: equipmentRecordType.value,
    user: equipmentRecordUser.value,
    trait: equipmentRecordTrait.value,
    durability: equipmentRecordDurability.value
  }, equipmentRecordSort.value);
  const visibleItems = visibleRecords.map((record) => records.find((entry) => entry.record === record));
  equipmentRecordCount.textContent = `전체 ${records.length}개 중 ${visibleItems.length}개 표시`;
  equipmentRecordList.replaceChildren();

  if (!items.length) {
    const empty = document.createElement("p");
    empty.textContent = "아직 제작한 장비가 없습니다.";
    equipmentRecordList.append(empty);
    return;
  }

  if (!visibleItems.length) {
    const empty = document.createElement("p");
    empty.textContent = "조건에 맞는 장비 기록이 없습니다.";
    equipmentRecordList.append(empty);
    return;
  }

  for (const { item, record } of visibleItems) {
    const article = document.createElement("article");
    const traitText = record.trait ? `${record.trait.name} · ${record.trait.description}` : "발견된 특성 없음";
    const craftedAtText = record.craftedAt ? record.craftedAt.replace("T", " ").slice(0, 16) : "기록 없음";
    const modificationText = record.modifications.map(({ name }) => name).join(", ") || "개조 없음";
    article.innerHTML = `<header><strong></strong><span class="equipment-record-durability">내구도 ${record.durability}/${record.maxDurability}</span></header><p class="equipment-record-meta">사용자 ${record.userName} · 원정 ${record.expeditionCount}회 · 처치 ${record.kills}회</p><dl><div><dt>제작일</dt><dd>${craftedAtText}</dd></div><div><dt>특성</dt><dd>${traitText}</dd></div><div><dt>개조</dt><dd>${modificationText}</dd></div></dl><div class="nickname-controls"></div><details class="equipment-record-history"><summary>전체 이력 ${record.history.length}건</summary><ol></ol></details>`;
    article.querySelector("strong").textContent = record.nickname ? `${record.nickname} · ${record.name}` : record.name;
    const nicknameControls = article.querySelector(".nickname-controls");
    if (record.canNickname) {
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 12;
      input.placeholder = "장비 별명 (12자 이하)";
      input.setAttribute("aria-label", `${record.name} 별명`);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = record.nickname ? "별명 변경" : "별명 붙이기";
      const resultText = document.createElement("span");
      button.addEventListener("click", () => {
        const result = nicknameEquipment(item, input.value);
        resultText.textContent = result.message;
        if (!result.named) return;
        if (item === visitorState?.equipment) visitorState = { ...visitorState, equipment: result.item };
        else if (item === visitorState?.lostEquipment) visitorState = { ...visitorState, lostEquipment: result.item };
        else if (item === ironSword) ironSword = result.item;
        else if (item === ironDagger) ironDagger = result.item;
        else if (item === huntingSpear) huntingSpear = result.item;
        else if (item === fangSword) fangSword = result.item;
        else if (item === tuskSpear) tuskSpear = result.item;
        else if (item === trinketDagger) trinketDagger = result.item;
        renderEquipmentRecords();
      });
      nicknameControls.append(input, button, resultText);
    } else {
      nicknameControls.textContent = "사건 기록 3개가 쌓이면 별명을 붙일 수 있습니다.";
    }
    const historyList = article.querySelector("ol");
    for (const entry of record.history) {
      const line = document.createElement("li");
      const occurredAt = entry.occurredAt ? `${entry.occurredAt.replace("T", " ").slice(0, 16)} · ` : "";
      line.textContent = `${occurredAt}${entry.eventName} · ${entry.description}`;
      historyList.append(line);
    }
    if (!record.history.length) {
      const line = document.createElement("li");
      line.textContent = "아직 사건 기록이 없습니다.";
      historyList.append(line);
    }
    equipmentRecordList.append(article);
  }
}

for (const control of [equipmentRecordType, equipmentRecordUser, equipmentRecordTrait, equipmentRecordDurability, equipmentRecordSort]) {
  control.addEventListener("change", renderEquipmentRecords);
}

toggleEquipmentRecordFiltersButton.addEventListener("click", () => {
  const willCollapse = !equipmentRecordFilters.hidden;
  equipmentRecordFilters.hidden = willCollapse;
  toggleEquipmentRecordFiltersButton.setAttribute("aria-expanded", String(!willCollapse));
  toggleEquipmentRecordFiltersButton.textContent = willCollapse ? "펼치기" : "접기";
});

function looseEquipmentItems() {
  return [ironSword, ironDagger, huntingSpear, fangSword, tuskSpear, trinketDagger].filter(Boolean);
}

function eligibleEquipmentRecipients() {
  return [visitorState, lukeState].filter((npc) => npc
    && !npc.equipment
    && npc.expedition?.status !== "away"
    && (npc.id === "thomas" ? talkedToThomas : (npc.trust ?? 0) > 0));
}

function renderEquipmentManagement(preferredNpcId = equipmentRecipient.value) {
  const recipients = eligibleEquipmentRecipients();
  equipmentRecipient.replaceChildren(...recipients.map((npc) => {
    const option = document.createElement("option");
    option.value = npc.id;
    option.textContent = `${npc.name} · ${npc.role}`;
    option.selected = npc.id === preferredNpcId;
    return option;
  }));
  equipmentRecipient.disabled = recipients.length === 0;

  const items = looseEquipmentItems();
  const entries = equipmentManagementEntries(items);
  equipmentManagementList.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement("p");
    empty.textContent = "지급할 수 있는 보유 장비가 없습니다.";
    equipmentManagementList.append(empty);
  }
  for (const entry of entries) {
    const article = document.createElement("article");
    article.innerHTML = `<header><strong></strong><span class="equipment-type">${entry.weaponType}</span></header><div class="equipment-durability"><span>내구도 <strong>${entry.durability}/${entry.maxDurability}</strong></span><span class="durability-state" data-state="${entry.durabilityState}">${entry.durabilityState} · ${entry.durabilityPercent}%</span><progress value="${entry.durability}" max="${entry.maxDurability}" aria-label="내구도 ${entry.durabilityPercent}%"></progress></div><dl><div><dt>원정</dt><dd>${entry.expeditions}회</dd></div><div><dt>처치</dt><dd>${entry.kills}회</dd></div></dl><p class="equipment-trait">특성 · ${entry.trait}</p><button class="equipment-assign" type="button">이 장비 지급</button>`;
    article.querySelector("strong").textContent = entry.name;
    const button = article.querySelector("button");
    button.disabled = recipients.length === 0;
    button.addEventListener("click", () => {
      const npc = recipients.find(({ id }) => id === equipmentRecipient.value);
      if (!npc) return;
      const result = assignManagedEquipment(looseEquipmentItems(), entry.item.id, npc);
      if (result.given) {
        removeLooseEquipment(entry.item);
        if (npc.id === "thomas") visitorState = result.npc;
        else lukeState = result.npc;
        const npcElement = npc.id === "thomas" ? visitorElement : lukeElement;
        const label = npcElement?.querySelector(".npc-equipment");
        if (label) label.textContent = `장비: ${result.npc.equipment.name}`;
        renderRepairOption();
        renderObjective();
      }
      equipmentManagementResult.textContent = result.message;
      interactionMessage.textContent = result.message;
      renderEquipmentManagement();
    });
    equipmentManagementList.append(article);
  }
  if (!recipients.length) equipmentManagementResult.textContent = "대화를 마치고 장비가 없는 모험가가 있어야 지급할 수 있습니다.";
}

function openEquipmentManagement(preferredNpcId) {
  renderEquipmentManagement(preferredNpcId);
  openPanel(equipmentManagement);
  pressedKeys.clear();
  closeEquipmentManagementButton.focus();
}

openEquipmentManagementButton.addEventListener("click", () => openEquipmentManagement());
closeEquipmentManagementButton.addEventListener("click", () => closePanel(equipmentManagement, () => openEquipmentManagementButton.focus()));

openEquipmentRecordsButton.addEventListener("click", () => {
  renderEquipmentRecords();
  openPanel(equipmentRecords);
  pressedKeys.clear();
  renderNeeded = true;
  closeEquipmentRecordsButton.focus();
});

closeEquipmentRecordsButton.addEventListener("click", () => {
  closePanel(equipmentRecords, () => openEquipmentRecordsButton.focus());
});

function renderObjective() {
  const nextObjective = currentObjective({
    talkedToThomas,
    ironSword,
    ironDagger,
    huntingSpear,
    fangSword,
    npc: visitorState
  });
  renderGuidance(nextObjective);
}

function renderExpeditionReport() {
  const reportingNpc = latestReportNpcId === "luke" ? lukeState : visitorState;
  const report = reportingNpc?.expedition?.report;
  const reportEquipment = reportingNpc?.equipment ?? reportingNpc?.lostEquipment;
  const latestRecord = reportEquipment?.history?.at(-1);
  expeditionReport.hidden = !report || !expeditionReportOpen;
  openExpeditionReportButton.hidden = !report || expeditionReportOpen;
  newExpeditionReportBadge.hidden = !expeditionReportUnread;
  syncUiPriority();
  if (!report) return;

  reportSummary.textContent = report.summary;
  reportEquipmentImpact.hidden = !report.matchup?.reason;
  reportEquipmentImpact.textContent = report.matchup?.reason ? `장비 영향 · ${report.matchup.reason}` : "";
  const comparison = expeditionWeaponComparison(reportingNpc.expedition.questId, report.matchup?.weaponType);
  reportWeaponComparison.hidden = !comparison;
  reportWeaponComparison.textContent = comparison
    ? `다른 선택 · ${comparison.usedWeapon} 대신 ${comparison.alternativeWeapon} 사용 시 처치 ${comparison.used.kills}→${comparison.alternative.kills}, 부상 ${comparison.used.injuries}→${comparison.alternative.injuries}, 내구도 손실 ${comparison.used.durabilityLoss}→${comparison.alternative.durabilityLoss}`
    : "";
  reportStoryClue.hidden = !report.storyClue;
  reportStoryClue.textContent = report.storyClue ? `다음 이야기 단서 · ${report.storyClue}` : "";
  reportBattles.textContent = `${report.battles}회`;
  reportKills.textContent = Object.entries(report.kills)
    .map(([monsterId, quantity]) => `${monsterId === "boar" ? "멧돼지" : monsterId === "goblin" ? "고블린 정찰병" : "늑대"} ${quantity}마리`)
    .join(", ");
  reportInjuries.textContent = `${report.injuries}회`;
  reportDurability.textContent = `${report.durabilityAfter}/${report.maxDurability}`;
  const durabilityIndicator = createDeltaIndicator(-report.durabilityLoss);
  if (durabilityIndicator) reportDurability.append(durabilityIndicator);
  reportLoot.textContent = Object.entries(report.loot ?? {})
    .map(([materialId, quantity]) => `${MATERIALS[materialId]?.name ?? materialId} ${quantity}개`)
    .join(", ");
  reportTrust.textContent = `${report.trustChange >= 0 ? "+" : ""}${report.trustChange} · 현재 ${reportingNpc.trust}`;
  equipmentHistory.textContent = reportEquipment && latestRecord
    ? `${reportEquipment.name} 기록 · ${latestRecord.description}`
    : "장비 없이 수행한 보급 의뢰입니다.";
}

closeExpeditionReportButton.addEventListener("click", () => {
  expeditionReportOpen = false;
  renderExpeditionReport();
  openExpeditionReportButton.focus();
});

openExpeditionReportButton.addEventListener("click", () => {
  expeditionReportOpen = true;
  expeditionReportUnread = false;
  renderExpeditionReport();
  closeExpeditionReportButton.focus();
});

function playExpeditionReportReveal() {
  expeditionReport.classList.remove("is-revealing");
  void expeditionReport.offsetWidth;
  expeditionReport.classList.add("is-revealing");
  equipmentHistory.addEventListener("animationend", () => {
    expeditionReport.classList.remove("is-revealing");
  }, { once: true });
}

function renderNpcTrust(npc) {
  const element = document.querySelector(`#${npc.id}`);
  const label = element?.querySelector(".npc-trust");
  if (label) label.textContent = `신뢰 ${npc.trust ?? 0}`;
}

function renderTime() {
  const expeditionNpc = [visitorState, lukeState].find((npc) => npc?.expedition?.status === "away")
    ?? [visitorState, lukeState].find((npc) => npc?.expedition?.status === "returned");
  const expedition = expeditionNpc?.expedition;
  const isAway = expedition?.status === "away";
  const elapsedHours = expedition?.elapsedHours ?? null;
  const previousStatus = timeStatus.textContent;
  setButtonDisabled(advanceTimeButton, !isAway);
  const nextStatus = isAway
    ? `원정 경과 ${expedition.elapsedHours}/${EXPEDITION_DURATION_HOURS}시간`
    : expedition?.status === "returned"
      ? `${expeditionNpc.name} 귀환`
      : "원정 대기";
  timeStatus.textContent = nextStatus;
  const timeDelta = !renderedTimeWasAway || elapsedHours === null ? 0 : elapsedHours - renderedElapsedHours;
  const timeIndicator = createDeltaIndicator(timeDelta, "시간");
  if (timeIndicator) timeStatus.append(timeIndicator);
  renderedElapsedHours = elapsedHours;
  renderedTimeWasAway = isAway;
  if (previousStatus && previousStatus !== nextStatus) playStateFeedback(timeStatus);
}

advanceTimeButton.addEventListener("click", () => {
  const expeditionNpc = [visitorState, lukeState].find((npc) => npc?.expedition?.status === "away");
  const result = advanceExpedition(expeditionNpc, 2);
  if (result.npc.id === "thomas") visitorState = result.npc;
  else lukeState = result.npc;
  if (result.returned) {
    latestReportNpcId = result.npc.id;
    expeditionReportOpen = true;
    expeditionReportUnread = true;
    toast.show(`${result.npc.name}가 원정에서 귀환했습니다. 결과를 확인하세요.`, "return");
    const completedQuestId = result.npc.expedition.questId;
    const reward = claimQuestReport({
      quests: QUESTS,
      progress: questProgress,
      questId: completedQuestId,
      inventory,
      guild: guildState,
      report: result.npc.expedition.report
    });
    const previousGuild = guildState;
    questProgress = reward.progress;
    guildState = reward.guild;
    applyMaterialInventory(reward.inventory, `${QUESTS[completedQuestId]?.title ?? "원정"} 보상`);
    result.npc.expedition = { ...result.npc.expedition, report: reward.report };
    if (result.npc.id === "thomas") visitorState = result.npc;
    else lukeState = result.npc;
    renderGuildStatus();
    showGuildPromotion(previousGuild, guildState);
    const previousSelection = selectedQuest;
    selectedQuest = reRegisterCompletedQuest(QUESTS, selectedQuest, completedQuestId);
    if (previousSelection && !selectedQuest) {
      questSelectionResult.textContent = `${previousSelection.title} 완료 · 의뢰판에서 다시 등록할 수 있습니다.`;
    }
    renderMaterials();
    const returnedElement = result.npc.id === "thomas" ? visitorElement : lukeElement;
    workshopElement.append(returnedElement);
    visitorNotice.textContent = result.npc.lostEquipment
      ? `${result.npc.name}가 돌아왔지만 ${result.npc.lostEquipment.name}을 숲에 잃어버렸습니다.`
      : result.npc.equipment
        ? `${result.npc.name}가 ${result.npc.equipment.name}을 들고 원정에서 돌아왔습니다.`
        : `${result.npc.name}가 긴급 보급품을 들고 돌아왔습니다.`;
  } else if (result.npc.expedition?.status === "away") {
    interactionMessage.textContent = result.message;
    visitorNotice.textContent = `${result.npc.name}가 숲을 탐험 중입니다. (${result.npc.expedition.elapsedHours}/${EXPEDITION_DURATION_HOURS}시간)`;
  }
  renderTime();
  renderExpeditionReport();
  if (result.returned) playExpeditionReportReveal();
  renderRepairOption();
  renderObjective();
});

repairEquipmentButton.addEventListener("click", () => {
  const result = repairEquipment(visitorState?.equipment, inventory, REPAIR_RULES.fullRepair);
  applyMaterialInventory(result.inventory, `${visitorState?.equipment?.name ?? "장비"} 수리`);
  if (result.repaired) visitorState = { ...visitorState, equipment: result.item };
  craftResult.textContent = result.message;
  interactionMessage.textContent = result.message;
  renderMaterials();
  renderRepairOption();
});

modifyEquipmentButton.addEventListener("click", () => {
  const result = modifyEquipment(visitorState?.equipment, inventory, MODIFICATION_RULES.wolfFangEdge);
  applyMaterialInventory(result.inventory, `${visitorState?.equipment?.name ?? "장비"} 송곳니 날 개조`);
  if (result.modified) visitorState = { ...visitorState, equipment: result.item };
  craftResult.textContent = result.message;
  interactionMessage.textContent = result.message;
  renderMaterials();
  renderRepairOption();
});

craftIronSwordButton.addEventListener("click", () => {
  if (ironDagger || huntingSpear) return;
  const result = craft(RECIPES.ironSword, inventory);
  applyMaterialInventory(result.inventory, `${RECIPES.ironSword.name} 제작`);
  ironSword = result.item ?? ironSword;
  playCraftSuccess(craftIronSwordButton, result);
  craftResult.textContent = result.message;
  if (result.crafted) toast.show(result.message, "craft");
  setButtonDisabled(craftIronSwordButton, Boolean(ironSword));
  setButtonDisabled(craftIronDaggerButton, Boolean(ironSword));
  setButtonDisabled(craftHuntingSpearButton, Boolean(ironSword));
  renderMaterials();
  renderObjective();
});

craftIronDaggerButton.addEventListener("click", () => {
  if (ironSword || huntingSpear) return;
  const result = craft(RECIPES.ironDagger, inventory);
  applyMaterialInventory(result.inventory, `${RECIPES.ironDagger.name} 제작`);
  ironDagger = result.item ?? ironDagger;
  playCraftSuccess(craftIronDaggerButton, result);
  craftResult.textContent = result.message;
  if (result.crafted) toast.show(result.message, "craft");
  setButtonDisabled(craftIronDaggerButton, Boolean(ironDagger));
  setButtonDisabled(craftIronSwordButton, Boolean(ironDagger));
  setButtonDisabled(craftHuntingSpearButton, Boolean(ironDagger));
  renderMaterials();
  renderObjective();
});

craftHuntingSpearButton.addEventListener("click", () => {
  if (ironSword || ironDagger) return;
  const result = craft(RECIPES.huntingSpear, inventory);
  applyMaterialInventory(result.inventory, `${RECIPES.huntingSpear.name} 제작`);
  huntingSpear = result.item ?? huntingSpear;
  playCraftSuccess(craftHuntingSpearButton, result);
  craftResult.textContent = result.message;
  if (result.crafted) toast.show(result.message, "craft");
  setButtonDisabled(craftHuntingSpearButton, Boolean(huntingSpear));
  setButtonDisabled(craftIronSwordButton, Boolean(huntingSpear));
  setButtonDisabled(craftIronDaggerButton, Boolean(huntingSpear));
  renderMaterials();
  renderObjective();
});

craftFangSwordButton.addEventListener("click", () => {
  const result = craft(RECIPES.fangSword, inventory);
  applyMaterialInventory(result.inventory, `${RECIPES.fangSword.name} 제작`);
  fangSword = result.item ?? fangSword;
  playCraftSuccess(craftFangSwordButton, result);
  craftResult.textContent = result.message;
  if (result.crafted) toast.show(result.message, "craft");
  setButtonDisabled(craftFangSwordButton, Boolean(fangSword));
  renderMaterials();
  const discovery = discoverActivatedTrait(fangSword);
  if (discovery) {
    fangSword = discovery.item;
    traitDiscoveryTitle.textContent = discovery.trait.name;
    traitDiscoveryDescription.textContent = discovery.trait.description;
    traitDiscovery.hidden = false;
    interactionMessage.textContent = discovery.message;
    pressedKeys.clear();
    closeTraitDiscoveryButton.focus();
  }
  renderObjective();
});

craftTuskSpearButton.addEventListener("click", () => {
  const result = craft(RECIPES.tuskSpear, inventory);
  applyMaterialInventory(result.inventory, `${RECIPES.tuskSpear.name} 제작`);
  tuskSpear = result.item ?? tuskSpear;
  playCraftSuccess(craftTuskSpearButton, result);
  craftResult.textContent = result.message;
  if (result.crafted) toast.show(result.message, "craft");
  setButtonDisabled(craftTuskSpearButton, Boolean(tuskSpear));
  renderMaterials();
  const discovery = discoverActivatedTrait(tuskSpear);
  if (discovery) {
    tuskSpear = discovery.item;
    traitDiscoveryTitle.textContent = discovery.trait.name;
    traitDiscoveryDescription.textContent = discovery.trait.description;
    traitDiscovery.hidden = false;
    interactionMessage.textContent = discovery.message;
    pressedKeys.clear();
    closeTraitDiscoveryButton.focus();
  }
});

craftTrinketDaggerButton.addEventListener("click", () => {
  const result = craft(RECIPES.trinketDagger, inventory);
  applyMaterialInventory(result.inventory, `${RECIPES.trinketDagger.name} 제작`);
  trinketDagger = result.item ?? trinketDagger;
  playCraftSuccess(craftTrinketDaggerButton, result);
  craftResult.textContent = result.message;
  if (result.crafted) toast.show(result.message, "craft");
  setButtonDisabled(craftTrinketDaggerButton, Boolean(trinketDagger));
  renderMaterials();
  const discovery = discoverActivatedTrait(trinketDagger);
  if (discovery) {
    trinketDagger = discovery.item;
    traitDiscoveryTitle.textContent = discovery.trait.name;
    traitDiscoveryDescription.textContent = discovery.trait.description;
    traitDiscovery.hidden = false;
    interactionMessage.textContent = discovery.message;
    pressedKeys.clear();
    closeTraitDiscoveryButton.focus();
  }
});

closeTraitDiscoveryButton.addEventListener("click", () => {
  traitDiscovery.hidden = true;
  craftFangSwordButton.focus();
});

function toggleWorkbench() {
  const step = workbenchStep(workbenchOpen);
  workbenchOpen = step.open;
  if (workbenchOpen) {
    selectWorkbenchTab(workbenchTabs[0]);
    openPanel(workbenchPanel);
    craftableOnlyInput.focus();
  } else {
    closePanel(workbenchPanel);
    workshopElement.focus({ preventScroll: true });
  }
  interactionMessage.textContent = step.message;
  pressedKeys.clear();
}

function advanceDialogue(npc) {
  activeDialogueNpc = npc;
  dialogueElement.dataset.npcId = npc.id;
  const step = dialogueStep(npc.dialogue, dialogueIndex);
  dialogueIndex = step.index;
  if (!step.open) {
    const nextNpc = trustAfterDialogue(npc);
    if (npc.id === "thomas") {
      talkedToThomas = true;
      visitorState = nextNpc;
    } else if (npc.id === "luke") {
      lukeState = nextNpc;
    }
    renderNpcTrust(nextNpc);
  }
  if (step.open) openPanel(dialogueElement);
  else closePanel(dialogueElement);
  dialogueSpeaker.textContent = step.open ? npc.name : "";
  dialogueLine.textContent = step.line ?? "";
  interactionMessage.textContent = step.open ? `${npc.name}와 대화 중입니다.` : `${npc.name}와 대화를 마쳤습니다.`;
  visitorElement?.classList.toggle("is-talking", step.open && npc.id === "thomas");
  lukeElement?.classList.toggle("is-talking", step.open && npc.id === "luke");
  if (!step.open) {
    activeDialogueNpc = null;
    delete dialogueElement.dataset.npcId;
  }
  pressedKeys.clear();
  renderObjective();
}

function gameplayInputBlocked() {
  if (!titleScreen.hidden) return true;
  return isGameplayInputBlocked({
    dialogueOpen: panelIsOpen(dialogueElement),
    workbenchOpen,
    traitDiscoveryOpen: !traitDiscovery.hidden,
    promotionReportOpen: !promotionReport.hidden,
    questBoardOpen: panelIsOpen(questBoard),
    equipmentRecordsOpen: panelIsOpen(equipmentRecords),
    equipmentManagementOpen: panelIsOpen(equipmentManagement),
    adventurerStatusOpen: panelIsOpen(adventurerStatusPanel),
    materialLedgerOpen: panelIsOpen(materialLedgerPanel),
    guildRecordsOpen: panelIsOpen(guildRecordsPanel),
    settingsOpen: panelIsOpen(settingsPanel)
  });
}

function looseEquipment() {
  return [ironSword, ironDagger, huntingSpear, fangSword, tuskSpear, trinketDagger].find(Boolean) ?? null;
}

function removeLooseEquipment(item) {
  if (item === ironSword) ironSword = null;
  else if (item === ironDagger) ironDagger = null;
  else if (item === huntingSpear) huntingSpear = null;
  else if (item === fangSword) fangSword = null;
  else if (item === tuskSpear) tuskSpear = null;
  else if (item === trinketDagger) trinketDagger = null;
}

function interactionTargets() {
  const workshop = workshopElement.getBoundingClientRect();
  return interactableElements().filter((element) => element.isConnected).map((element) => {
    const rect = element.getBoundingClientRect();
    return {
      element,
      name: element.dataset.name,
      message: element.dataset.interaction,
      x: rect.left - workshop.left,
      y: rect.top - workshop.top,
      width: rect.width,
      height: rect.height
    };
  });
}

function npcInteractionLabel(target) {
  const npcState = target.element.dataset.npcId === "thomas" ? visitorState : lukeState;
  if (npcState?.lostEquipment) return `${target.name} 장비 회수 원정 출발`;
  if (!npcState?.equipment) return `${target.name}와 대화`;
  if ((npcState.equipment.durability ?? npcState.equipment.maxDurability ?? 100) <= 0) {
    return `${target.name}의 장비 수리 필요`;
  }
  return `${target.name} 원정 출발`;
}

function render() {
  const appearance = movementAppearance(pressedKeys, playerFacing);
  playerFacing = appearance.facing;
  player.style.width = `${PLAYER.size}px`;
  player.style.height = `${PLAYER.size}px`;
  player.style.transform = `translate(${position.x}px, ${position.y}px)`;
  player.classList.toggle("is-walking", appearance.moving);
  player.dataset.facing = playerFacing;
  positionLabel.textContent = `X ${Math.round(position.x)} · Y ${Math.round(position.y)}`;
  nearbyTarget = nearestInteractable(
    { x: position.x, y: position.y, width: PLAYER.size, height: PLAYER.size },
    interactionTargets()
  );
  interactionPrompt.hidden = !nearbyTarget;
  interactionPrompt.textContent = nearbyTarget
    ? `E · ${nearbyTarget.element.dataset.npcId
      ? npcInteractionLabel(nearbyTarget)
      : `${nearbyTarget.name} 살펴보기`}`
    : "";
  for (const element of interactableElements()) {
    element.classList.toggle("is-nearby", element === nearbyTarget?.element);
  }
}

function frame(currentTime) {
  const deltaSeconds = Math.min((currentTime - previousTime) / 1000, 0.05);
  previousTime = currentTime;
  if (pressedKeys.size > 0) {
    const previousPosition = position;
    position = movePlayer(position, pressedKeys, deltaSeconds);
    if (tutorialState.active && !tutorialState.moved && (position.x !== previousPosition.x || position.y !== previousPosition.y)) {
      tutorialState = { ...tutorialState, moved: true };
      renderGuidance();
    }
    renderNeeded = true;
  }
  if (renderNeeded) {
    render();
    renderNeeded = false;
  }
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const shortcutPanels = {
    "quest-board": [questBoard, openQuestBoardButton],
    "equipment-records": [equipmentRecords, openEquipmentRecordsButton],
    "equipment-management": [equipmentManagement, openEquipmentManagementButton],
    "adventurer-status": [adventurerStatusPanel, openAdventurerStatusButton],
    "material-ledger": [materialLedgerPanel, openMaterialLedgerButton],
    "guild-records": [guildRecordsPanel, openGuildRecordsButton],
    "settings-panel": [settingsPanel, openSettingsButton]
  };
  const openKeyboardPanel = Object.values(shortcutPanels).map(([panel]) => panel).find(panelIsOpen);
  if (openKeyboardPanel && trapPanelFocus(event, openKeyboardPanel)) return;
  if (key === "escape" && !event.repeat) {
    if (workbenchOpen) {
      event.preventDefault();
      toggleWorkbench();
      return;
    }
    if (openKeyboardPanel) {
      event.preventDefault();
      openKeyboardPanel.querySelector("[id^='close-']")?.click();
      return;
    }
  }
  const shortcutPanel = shortcutPanels[PANEL_SHORTCUTS[key]];
  if (shortcutPanel && !event.repeat && !isTypingTarget(event.target) && !gameplayInputBlocked()) {
    event.preventDefault();
    shortcutPanel[1].click();
    return;
  }
  if (movementKeys.has(key)) {
    event.preventDefault();
    if (!gameplayInputBlocked()) {
      pressedKeys.add(key);
      renderNeeded = true;
    }
  }
  if (key === "e" && !event.repeat) {
    queueMicrotask(persistGame);
    event.preventDefault();
    if (!titleScreen.hidden) return;
    if (!traitDiscovery.hidden || !promotionReport.hidden) return;
    if (panelIsOpen(settingsPanel)) return;
    if (panelIsOpen(questBoard) || panelIsOpen(equipmentRecords) || panelIsOpen(equipmentManagement) || panelIsOpen(adventurerStatusPanel) || panelIsOpen(materialLedgerPanel) || panelIsOpen(guildRecordsPanel)) return;
    if (workbenchOpen) {
      toggleWorkbench();
      return;
    }
    if (panelIsOpen(dialogueElement)) {
      advanceDialogue(activeDialogueNpc ?? visitorState);
      return;
    }
    const npc = nearbyTarget?.element.dataset.npcId
      ? findVisitor(NPCS, nearbyTarget.element.dataset.npcId)
      : null;
    if (npc) {
      const npcState = npc.id === "thomas" ? visitorState : lukeState;
      const matchingQuest = selectedQuest?.npcId === npc.id ? selectedQuest.id : npcState.questId;
      const dialogueComplete = npc.id === "thomas" ? talkedToThomas : (npcState.trust ?? 0) > 0;
      const matchingQuestData = QUESTS[matchingQuest];
      if (npcState.equipment || npcState.lostEquipment || matchingQuestData?.requiresEquipment === false) {
        const result = startExpedition(npcState, "숲", matchingQuest, {
          requiresEquipment: matchingQuestData?.requiresEquipment !== false
        });
        if (npc.id === "thomas") visitorState = result.npc;
        else lukeState = result.npc;
        interactionMessage.textContent = result.message;
        if (result.departed) {
          nearbyTarget.element.remove();
          nearbyTarget = null;
          visitorNotice.textContent = result.npc.lostEquipment
            ? `${result.npc.name}가 잃어버린 ${result.npc.lostEquipment.name} 회수에 나섰습니다.`
            : result.npc.equipment
              ? `${result.npc.name}가 ${result.npc.equipment.name}을 들고 숲 원정을 떠났습니다.`
              : `${result.npc.name}가 장비 없이 긴급 보급에 나섰습니다.`;
          renderTime();
          renderObjective();
        }
      } else if (dialogueComplete && looseEquipment()) {
        openEquipmentManagement(npc.id);
      } else {
        advanceDialogue(npcState);
      }
    } else if (nearbyTarget?.element.classList.contains("bench")) {
      dialogueIndex = -1;
      activeDialogueNpc = null;
      closePanel(dialogueElement);
      visitorElement?.classList.remove("is-talking");
      lukeElement?.classList.remove("is-talking");
      toggleWorkbench();
    } else {
      dialogueIndex = -1;
      activeDialogueNpc = null;
      closePanel(dialogueElement);
      visitorElement?.classList.remove("is-talking");
      lukeElement?.classList.remove("is-talking");
      interactionMessage.textContent = nearbyTarget?.message ?? "상호작용할 대상이 가까이에 없습니다.";
    }
  }
});

window.addEventListener("keyup", (event) => {
  if (pressedKeys.delete(event.key.toLowerCase())) renderNeeded = true;
});
window.addEventListener("blur", () => {
  if (pressedKeys.size > 0) renderNeeded = true;
  pressedKeys.clear();
});
document.addEventListener("click", () => queueMicrotask(persistGame));
window.addEventListener("beforeunload", persistGame);

restoreGameView();
renderGuildStatus();
render();
renderTime();
renderExpeditionReport();
syncUiPriority();
renderRepairOption();
renderObjective();
requestAnimationFrame(frame);
