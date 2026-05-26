import { useReducer, useCallback, useEffect } from "react";
import { State, Action } from "../lib/types";
import { classifyImage } from "../lib/classification-service";
import { getImageValidationError } from "../lib/image-validation";

const initialState: State = {
  appState: "idle",
  file: null,
  previewUrl: null,
  result: null,
  error: null,
};

function classificationReducer(state: State, action: Action): State {
  switch (action.type) {
    case "SELECT_FILE":
      return {
        ...state,
        appState: "selected",
        file: action.file,
        previewUrl: action.previewUrl,
        result: null,
        error: null,
      };
    case "VALIDATION_ERROR":
      return {
        ...initialState,
        error: action.error,
      };
    case "PREDICT":
      return {
        ...state,
        appState: "analyzing",
        error: null,
      };
    case "SUCCESS":
      return {
        ...state,
        appState: "result",
        result: action.result,
        error: null,
      };
    case "ERROR":
      return {
        ...state,
        appState: "error",
        error: action.error,
      };
    case "RESET":
      return initialState;
    case "RETRY":
      return {
        ...state,
        appState: "analyzing",
        error: null,
      };
    default:
      return state;
  }
}

export function useClassification() {
  const [state, dispatch] = useReducer(classificationReducer, initialState);

  const selectFile = useCallback((file: File) => {
    const validationError = getImageValidationError(file);

    if (validationError) {
      dispatch({ type: "VALIDATION_ERROR", error: validationError });
      return false;
    }

    // Revoke old URL if it exists
    if (state.previewUrl) {
      URL.revokeObjectURL(state.previewUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    dispatch({ type: "SELECT_FILE", file, previewUrl });
    return true;
  }, [state.previewUrl]);

  const predict = useCallback(async () => {
    if (!state.file) {
      dispatch({ type: "ERROR", error: "Không tìm thấy file để phân tích." });
      return;
    }

    dispatch({ type: "PREDICT" });
    try {
      const result = await classifyImage(state.file);
      dispatch({ type: "SUCCESS", result });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi phân loại hình ảnh.";

      dispatch({ type: "ERROR", error: message });
    }
  }, [state.file]);

  const reset = useCallback(() => {
    if (state.previewUrl) {
      URL.revokeObjectURL(state.previewUrl);
    }
    dispatch({ type: "RESET" });
  }, [state.previewUrl]);

  const retry = useCallback(async () => {
    if (!state.file) {
      dispatch({ type: "ERROR", error: "Không tìm thấy file để phân tích lại." });
      return;
    }
    dispatch({ type: "RETRY" });
    try {
      const result = await classifyImage(state.file);
      dispatch({ type: "SUCCESS", result });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi phân loại hình ảnh.";

      dispatch({ type: "ERROR", error: message });
    }
  }, [state.file]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (state.previewUrl) {
        URL.revokeObjectURL(state.previewUrl);
      }
    };
  }, [state.previewUrl]);

  return {
    ...state,
    selectFile,
    predict,
    reset,
    retry,
  };
}
