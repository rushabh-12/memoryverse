export const initialState = { phase: "start", round: null, result: null, themeId: null };

export function gameReducer(state, action) {
  switch (action.type) {
    case "START_GAME":
      return { phase: "observe", round: action.round, themeId: action.themeId, result: null };
    case "END_OBSERVE":
      return { ...state, phase: "recall" };
    case "SUBMIT_RECALL":
      return { ...state, phase: "results", result: action.result };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}
