import type { ZodSchema } from "zod";
import type { FormikErrors } from "formik";

export function zodValidate<T>(schema: ZodSchema<T>) {
    return (values: T): FormikErrors<T> => {
        const result = schema.safeParse(values);
        if (result.success) return {};

        const errors: Record<string, string> = {};
        for (const issue of result.error.issues) {
            const key = issue.path.join(".");
            if (!errors[key]) errors[key] = issue.message;
        }
        return errors as FormikErrors<T>;
    }
}