const goalInput = document.querySelector("#goal");
const goalType = document.querySelector("#goalType");
const goalForm = document.querySelector("#goalForm");
const useTime = document.querySelector("#useTime");
const goalTime = document.querySelector("#goalTime");
const timeArea = document.querySelector("#timeArea");
const timeMessage = document.querySelector("#timeMessage");
const submitMessage = document.querySelector("#submitMessage");
const confirmTime = document.querySelector("#confirmTime");
const completeTime = document.querySelector("#completeTime");

const goalMessage = document.querySelector("#goalMessage");
const typeMessage = document.querySelector("#typeMessage");

const startButton = document.querySelector("#startButton");
const confirmButton = document.querySelector("#confirmButton");
const backButton = document.querySelector("#backButton");
const completeButton = document.querySelector("#completeButton");
const restartButton = document.querySelector("#restartButton");
const saveButton = document.querySelector("#saveButton");
const savedHistoryLink = document.querySelector("#savedHistoryLink");
const saveMessage = document.querySelector("#saveMessage");
const historyMessage = document.querySelector("#historyMessage");
const historyList = document.querySelector("#historyList");

const startStep = document.querySelector("#startStep");
const inputStep = document.querySelector("#inputStep");

const confirmGoal = document.querySelector("#confirmGoal");
const confirmType = document.querySelector("#confirmType");

const completeGoal = document.querySelector("#completeGoal");
const completeType = document.querySelector("#completeType");

const flowNotice = document.querySelector("#flowNotice");

const tabButtons = document.querySelectorAll(".tab-button");
const tabContents = document.querySelectorAll(".tab-content");

let started = false;
let completed = false;
let saved = false;
let history = [];
let selectedFilter = "전체";
let activeTab = "write";
const draftKey = "haruGoalDraft";
const historyKey = "haruGoalHistory";
const draftNotice = document.querySelector("#draftNotice");
const resetDraft = document.querySelector("#resetDraft");
let restoring = false;
function persistDraft() {
  if (restoring || !started || saved) return;
  resetDraft.classList.remove("hidden");
  try {
    sessionStorage.setItem(draftKey, JSON.stringify({
      goal: goalInput.value, type: goalType.value, useTime: useTime.checked,
      time: goalTime.value, tab: activeTab, completed
    }));
    draftNotice.textContent = "작성 중인 내용은 이 탭에서 새로고침해도 유지됩니다.";
  } catch (error) {
    draftNotice.textContent = "임시 저장에 실패했습니다. 새로고침하면 내용이 사라질 수 있습니다.";
  }
}
function clearDraft() {
  try { sessionStorage.removeItem(draftKey); draftNotice.textContent = ""; }
  catch (error) { draftNotice.textContent = "임시값 삭제에 실패했습니다. 브라우저 저장 설정을 확인해주세요."; }
  resetDraft.classList.add("hidden");
}
function storeHistory(items) {
  try { sessionStorage.setItem(historyKey, JSON.stringify(items)); return true; }
  catch (error) { return false; }
}


// 10주차: 메뉴 이동, 현재 위치 및 모바일 메뉴
const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");
const navLinks = Array.from(mainNav.querySelectorAll('a[href^="#"]'));
const menuSections = navLinks.map((link) => document.querySelector(link.getAttribute("href")));
const mobileQuery = window.matchMedia("(max-width: 768px)");

function setMenuOpen(open) {
  const shouldOpen = mobileQuery.matches && open;
  mainNav.classList.toggle("menu-open", shouldOpen);
  menuToggle.setAttribute("aria-expanded", String(shouldOpen));
  menuToggle.textContent = shouldOpen ? "메뉴 닫기" : "메뉴 열기";
}
menuToggle.addEventListener("click", () => setMenuOpen(!mainNav.classList.contains("menu-open")));
navLinks.forEach((link) => link.addEventListener("click", () => {
  setCurrentNav(link.getAttribute("href"));
  setMenuOpen(false);
}));
mobileQuery.addEventListener("change", () => setMenuOpen(false));

function setCurrentNav(hash) {
  const validHash = navLinks.some((link) => link.getAttribute("href") === hash) ? hash : "#intro";
  navLinks.forEach((link) => {
    const current = link.getAttribute("href") === validHash;
    link.classList.toggle("current", current);
    if (current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function syncNavWithLocation() {
  setCurrentNav(window.location.hash || "#intro");
  setMenuOpen(false);
}
window.addEventListener("hashchange", syncNavWithLocation);
window.addEventListener("popstate", syncNavWithLocation);
// 페이지를 직접 스크롤한 경우에도 현재 보이는 영역과 메뉴 표시 동기화
let scrollPending = false;
window.addEventListener("scroll", () => {
  if (scrollPending) return;
  scrollPending = true;
  window.requestAnimationFrame(() => {
    scrollPending = false;
    let current = "#intro";
    const position = window.scrollY + 140;
    menuSections.forEach((section) => {
      if (section && section.offsetTop <= position) current = "#" + section.id;
    });
    setCurrentNav(current);
  });
}, { passive: true });
syncNavWithLocation();

const filterButtons = document.querySelectorAll(".filter-button");
const historyCount = document.querySelector("#historyCount");
filterButtons.forEach((button) => button.addEventListener("click", () => {
  selectedFilter = button.dataset.filter;
  showHistory();
}));

// 탭 열기
function openTab(tabName) {
  activeTab = tabName;
  tabButtons.forEach(function (button) {
    const selected = button.dataset.tab === tabName;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });

  tabContents.forEach(function (content) {
    const selected = content.id === tabName;
    content.classList.toggle("active", selected);
    content.hidden = !selected;
  });
  persistDraft();
}

// 입력값이 모두 정상인지 확인
function isFormValid() {
  const goal = goalInput.value.trim();
  const type = goalType.value;

  return goal.length >= 3 && type !== "" && (!useTime.checked || goalTime.value !== "");
}

// 입력 상태 검사
function validateForm() {
  const goal = goalInput.value.trim();

  // 목표 입력 확인
  if (goal.length < 3) {
    goalMessage.textContent = goal.length === 0 ? "오류: 목표를 입력해주세요." : "오류: 목표는 3자 이상 입력해주세요. 현재 " + goal.length + "자입니다.";
    goalMessage.className = "error";
    goalInput.setAttribute("aria-invalid", "true");
  } else {
    goalMessage.textContent = `확인: 목표를 ${goal.length}자 입력했습니다.`;

    goalMessage.className = "success";
    goalInput.setAttribute("aria-invalid", "false");
  }

  // 목표 종류 확인
  if (goalType.value === "") {
    typeMessage.textContent = "오류: 목표 종류를 선택해주세요.";

    typeMessage.className = "error";
    goalType.setAttribute("aria-invalid", "true");
  } else {
    typeMessage.textContent = `확인: ${goalType.value} 목표를 선택했습니다.`;

    typeMessage.className = "success";
    goalType.setAttribute("aria-invalid", "false");
  }

  if (useTime.checked && goalTime.value === "") {
    timeMessage.textContent = "오류: 목표 시간을 선택하거나 시간 설정을 해제해주세요.";
    goalTime.setAttribute("aria-invalid", "true");
  } else {
    timeMessage.textContent = "";
    goalTime.setAttribute("aria-invalid", "false");
  }
  submitMessage.textContent = "";
}

// 확인 화면 내용 갱신
function updateConfirm() {
  confirmGoal.textContent = goalInput.value.trim();

  confirmType.textContent = goalType.value;
  confirmTime.textContent = useTime.checked ? "목표 시간 : " + goalTime.value : "목표 시간 : 설정 안 함";
}

// 1단계 : 시작하기
startButton.addEventListener("click", function () {
  started = true;

  startStep.classList.add("hidden");
  inputStep.classList.remove("hidden");

  flowNotice.textContent = "";

  goalInput.focus();
  persistDraft();
});

// input 이벤트
goalInput.addEventListener("input", function () {
  completed = false; saved = false;
  validateForm();
  persistDraft();
});

// change 이벤트
goalType.addEventListener("change", function () {
  completed = false; saved = false;
  validateForm();
  persistDraft();
});

// 목표 시간 선택
useTime.addEventListener("change", function () {
  timeArea.classList.toggle("hidden", !useTime.checked);
  goalTime.disabled = !useTime.checked;
  if (!useTime.checked) goalTime.value = "";
  completed = false; saved = false;
  validateForm();
  persistDraft();
});
goalTime.addEventListener("input", () => { completed = false; saved = false; validateForm(); persistDraft(); });
goalTime.addEventListener("change", () => { completed = false; saved = false; validateForm(); persistDraft(); });

// 목표 작성 폼 제출
let submitting = false;
goalForm.addEventListener("submit", function (event) {
  event.preventDefault();
  validateForm();
  if (submitting) return;
  if (!isFormValid()) {
    submitMessage.textContent = "입력 내용을 확인해주세요. 목표는 3자 이상, 종류는 필수이며 시간 선택 시 시간도 입력해야 합니다.";
    submitMessage.className = "error";
    if (goalInput.value.trim().length < 3) goalInput.focus();
    else if (!goalType.value) goalType.focus();
    else goalTime.focus();
    return;
  }
  submitting = true;
  confirmButton.disabled = true;
  submitMessage.textContent = "목표를 등록하는 중입니다...";
  submitMessage.className = "info";

  // 브라우저 저장 공간 사용이 막히면 입력값을 유지하고 재시도 안내
  try {
    sessionStorage.setItem("haruGoalDraft", JSON.stringify({
      goal: goalInput.value, type: goalType.value, useTime: useTime.checked,
      time: useTime.checked ? goalTime.value : "", tab: "check", completed: false
    }));
    completed = false; saved = false;
    updateConfirm();
    flowNotice.textContent = "";
    submitMessage.textContent = "목표가 등록되었습니다.";
    openTab("check");
    backButton.focus();
  } catch (error) {
    submitMessage.textContent = "등록에 실패했습니다. 브라우저 저장 기능을 확인하고 다시 시도해주세요. 입력한 내용은 유지됩니다.";
    submitMessage.className = "error";
  } finally {
    submitting = false;
    confirmButton.disabled = false;
  }
});

// 이전 단계
backButton.addEventListener("click", function () {
  if (saved) { restartGoal(); return; }
  completed = false;
  openTab("write");

  startStep.classList.add("hidden");
  inputStep.classList.remove("hidden");

  flowNotice.textContent = "내용을 수정한 후 다시 확인해주세요.";

  flowNotice.className = "info";
  goalInput.focus();
});

// 3단계 → 완료
completeButton.addEventListener("click", function () {
  if (saved || !isFormValid()) return;
  completed = true;
  savedHistoryLink.hidden = true;
  saved = false;
  saveButton.disabled = false;
  saveMessage.textContent = "";

  completeGoal.textContent = `완료한 목표 : ${goalInput.value.trim()}`;

  completeType.textContent = `목표 종류 : ${goalType.value}`;
  completeTime.textContent = confirmTime.textContent;

  completeMessage.textContent = "오늘의 목표를 완료했습니다!";

  flowNotice.textContent = "";

  openTab("progress");
  saveButton.focus();
});

// 저장한 목표 목록 표시
function showHistory() {
  historyList.textContent = "";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === selectedFilter;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  const filteredHistory = selectedFilter === "전체"
    ? history
    : history.filter((item) => item.type === selectedFilter);
  historyCount.textContent = `표시 중인 목표 ${filteredHistory.length}개 (전체 ${history.length}개)`;
  if (history.length === 0) {
    historyMessage.textContent = "아직 저장한 목표가 없습니다. 목표를 완료한 후 저장해보세요.";
    return;
  }
  if (filteredHistory.length === 0) {
    historyMessage.textContent = `${selectedFilter} 종류에 해당하는 기록이 없습니다. 다른 필터를 선택해보세요.`;
    return;
  }
  historyMessage.textContent = `${selectedFilter} 목표 ${filteredHistory.length}개를 표시합니다.`;
  filteredHistory.forEach(function (item) {
    const historyItem = document.createElement("div");
    historyItem.className = "history-item";

    const historyText = document.createElement("p");
    historyText.textContent = `${item.goal} (${item.type})` + (item.time ? " / " + item.time : "");

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "삭제";
    deleteButton.setAttribute("aria-label", `${item.goal} 기록 삭제`);
    deleteButton.addEventListener("click", function () {
      const nextHistory = history.filter((savedItem) => savedItem.id !== item.id);
      if (!storeHistory(nextHistory)) { historyMessage.textContent = "삭제에 실패했습니다. 다시 시도해주세요."; return; }
      history = nextHistory;
      const removedIndex = filteredHistory.indexOf(item);
      showHistory();
      const remainingButtons = historyList.querySelectorAll(".history-item button");
      if (remainingButtons.length) remainingButtons[Math.min(removedIndex, remainingButtons.length - 1)].focus();
      else document.querySelector(`.filter-button[data-filter="${selectedFilter}"]`).focus();
    });
    historyItem.appendChild(historyText);
    historyItem.appendChild(deleteButton);
    historyList.appendChild(historyItem);
  });
}

// 완료한 목표 저장하기
saveButton.addEventListener("click", function () {
  if (!completed) {
    saveMessage.textContent = "먼저 목표를 완료해주세요.";
    return;
  }

  if (saved) {
    saveMessage.textContent = "이미 저장한 목표입니다. 나의 목표 기록에서 확인해주세요.";
    return;
  }

  const item = {
    id: Date.now(),
    goal: goalInput.value.trim(),
    type: goalType.value,
    time: useTime.checked ? goalTime.value : "",
  };
  const nextHistory = [...history, item];
  if (!storeHistory(nextHistory)) { saveMessage.textContent = "저장에 실패했습니다. 작성 내용은 유지됩니다. 저장 버튼을 다시 눌러주세요."; return; }
  history = nextHistory;

  saved = true;
  clearDraft();
  saveButton.disabled = true;
  savedHistoryLink.hidden = false;
  saveMessage.textContent = "목표를 저장했습니다. 아래 나의 목표 기록에서 확인할 수 있습니다.";
  selectedFilter = "전체";
  showHistory();
  savedHistoryLink.focus();
});

// 다시 시작
function restartGoal() {
  savedHistoryLink.hidden = true;
  // 입력값 초기화
  goalInput.value = "";
  goalType.value = "";
  useTime.checked = false;
  goalTime.value = "";
  goalTime.disabled = true;
  timeArea.classList.add("hidden");
  timeMessage.textContent = "";
  submitMessage.textContent = "";
  submitMessage.className = "info";
  clearDraft();

  // 상태 초기화
  started = false;
  completed = false;
  saved = false;
  saveButton.disabled = false;
  saveMessage.textContent = "";

  // 오류 / 안내 문구 초기화
  goalMessage.textContent = "목표를 입력해주세요.";

  goalMessage.className = "error";

  typeMessage.textContent = "목표 종류를 선택해주세요.";

  typeMessage.className = "error";

  flowNotice.textContent = "";
  flowNotice.className = "";

  // 버튼 초기화
  confirmButton.disabled = false;

  // 확인 화면 초기화
  confirmGoal.textContent = "";
  confirmType.textContent = "";

  // 완료 화면 초기화
  completeGoal.textContent = "";
  completeType.textContent = "";
  completeTime.textContent = "";
  confirmTime.textContent = "";

  completeMessage.textContent = "오늘의 목표를 완료했습니다.";

  // 처음 화면으로 이동
  startStep.classList.remove("hidden");
  inputStep.classList.add("hidden");

  openTab("write");
  [goalInput, goalType, goalTime].forEach(el => el.setAttribute("aria-invalid", "false"));
  startButton.focus();
}
restartButton.addEventListener("click", function () {
  if (saved || window.confirm("아직 저장하지 않은 목표입니다. 새 목표를 시작할까요?")) restartGoal();
});
resetDraft.addEventListener("click", function () {
  if (window.confirm("작성 중인 목표를 지우고 처음부터 다시 시작할까요?")) restartGoal();
});

// 탭 클릭
tabButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const target = button.dataset.tab;
    if (saved && target !== "progress") { restartGoal(); return; }

    // 목표 작성은 언제든 이동 가능
    if (target === "write") {
      openTab("write");
      flowNotice.textContent = "";
      return;
    }

    // 목표 확인
    if (target === "check") {
      if (!started || !completed && !isFormValid()) {
        openTab("write");

        if (!started) {
          flowNotice.textContent = "먼저 목표 작성을 시작해주세요.";
        } else {
          flowNotice.textContent = "목표와 목표 종류를 모두 입력해주세요.";
        }

        flowNotice.className = "error";

        return;
      }

      if (!completed) updateConfirm();

      flowNotice.textContent = "";

      openTab("check");
    }

    // 진행 현황
    if (target === "progress") {
      if (!completed) {
        flowNotice.textContent =
          "목표를 완료한 후 진행 현황을 확인할 수 있습니다.";

        flowNotice.className = "error";

        return;
      }

      flowNotice.textContent = "";

      openTab("progress");
    }
  });
});

// 13주차: 같은 탭에서 작성 상태 복구
function restoreDraft() {
  restoring = true;
  try {
    const records = JSON.parse(sessionStorage.getItem(historyKey) || "[]");
    if (Array.isArray(records)) history = records;
    const draft = JSON.parse(sessionStorage.getItem(draftKey) || "null");
    if (!draft || typeof draft.goal !== "string") return;
    started = true;
    goalInput.value = draft.goal.slice(0, 30);
    goalType.value = draft.type || "";
    useTime.checked = draft.useTime === true || (draft.useTime === undefined && !!draft.time);
    goalTime.value = useTime.checked ? (draft.time || "") : "";
    goalTime.disabled = !useTime.checked;
    timeArea.classList.toggle("hidden", !useTime.checked);
    startStep.classList.add("hidden");
    inputStep.classList.remove("hidden");
    resetDraft.classList.remove("hidden");
    validateForm();
    completed = draft.completed === true && isFormValid();
    if (isFormValid()) updateConfirm();
    if (completed) {
      completeGoal.textContent = `완료한 목표 : ${goalInput.value.trim()}`;
      completeType.textContent = `목표 종류 : ${goalType.value}`;
      completeTime.textContent = confirmTime.textContent;
      completeMessage.textContent = "오늘의 목표를 완료했습니다!";
    }
    const tab = draft.tab === "progress" && completed ? "progress" :
      draft.tab === "check" && isFormValid() ? "check" : "write";
    openTab(tab);
    draftNotice.textContent = "작성 중이던 목표를 복구했습니다. 이어서 진행해주세요.";
    flowNotice.textContent = tab === "progress" ? "아직 저장하지 않은 목표입니다." : "";
    flowNotice.className = "info";
    requestAnimationFrame(() => document.querySelector("#record").scrollIntoView());
  } catch (error) {
    draftNotice.textContent = "작성 상태를 복구하지 못했습니다. 새 목표를 작성해주세요.";
  } finally { restoring = false; }
}
restoreDraft();
showHistory();

// 11주차: 이메일 입력 형식 확인 (네트워크 전송·저장 없음)
const emailForm = document.querySelector("#emailForm");
const emailInput = document.querySelector("#emailInput");
const emailMessage = document.querySelector("#emailMessage");
emailForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (!emailInput.validity.valid) {
    emailInput.setAttribute("aria-invalid", "true");
    emailMessage.className = "error";
    emailMessage.textContent = "오류: 올바른 이메일 주소를 입력해주세요. 예: name@example.com";
    emailInput.focus();
  } else {
    emailInput.setAttribute("aria-invalid", "false");
    emailMessage.className = "success";
    emailMessage.textContent = "확인: 이메일 형식이 올바릅니다. 실제 신청이나 전송은 하지 않았습니다.";
  }
});
emailInput.addEventListener("input", function () {
  emailInput.setAttribute("aria-invalid", "false");
});

// 12주차: 재사용 가능한 탭 키보드 조작
tabButtons.forEach(function (button, index) {
  button.addEventListener("keydown", function (event) {
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabButtons.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabButtons.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    tabButtons.forEach((tab, i) => { tab.tabIndex = i === nextIndex ? 0 : -1; });
    tabButtons[nextIndex].focus();
  });
});

// 12주차: 재사용 가능한 아코디언 컴포넌트
const accordionButtons = document.querySelectorAll(".accordion-button");

function toggleAccordion(button) {
  const panelId = button.getAttribute("aria-controls");
  const panel = document.querySelector("#" + panelId);
  const isOpen = button.getAttribute("aria-expanded") === "true";

  button.setAttribute("aria-expanded", String(!isOpen));
  panel.hidden = isOpen;
}

accordionButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    toggleAccordion(button);
  });
});

