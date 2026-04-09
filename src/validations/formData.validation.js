const { z } = require('zod');

const formDataIdSchema = z.object({
    params: z.object({
        formId: z.string().min(1, 'Form ID is required'),
    }),
});

const formDataRecordSchema = z.object({
    params: z.object({
        formId: z.string().min(1, 'Form ID is required'),
        dataId: z.string().min(1, 'Data ID is required'),
    }),
});

const createFormDataSchema = z.object({
    params: z.object({
        formId: z.string().min(1, 'Form ID is required'),
    }),
    body: z.object({
        data: z.any(),
    }),
});

const updateFormDataSchema = z.object({
    params: z.object({
        formId: z.string().min(1, 'Form ID is required'),
        dataId: z.string().min(1, 'Data ID is required'),
    }),
    body: z.object({
        data: z.any(),
    }),
});

const createFormDataBodySchema = z.object({
    body: z.object({
        formId: z.string().min(1, 'Form ID is required'),
        data: z.any(),
    }),
});

const getAllFormDataQuerySchema = z.object({
    query: z.object({
        formId: z.string().min(1, 'Form ID is required'),
    }),
});

const exportPDFSchema = z.object({
    params: z.object({
        formId: z.string().min(1, 'Form ID is required'),
    }),
    body: z.object({
        selectedFields: z.record(z.string(), z.boolean()),
    }),
});

module.exports = {
    formDataIdSchema,
    formDataRecordSchema,
    createFormDataSchema,
    updateFormDataSchema,
    createFormDataBodySchema,
    getAllFormDataQuerySchema,
    exportPDFSchema,
};
