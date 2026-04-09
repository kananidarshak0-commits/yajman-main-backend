const formDataService = require('../services/formData.service');
const response = require('../utils/response');
const constant = require('../constants');
const ExcelJS = require('exceljs');

/**
 * Get all form data entries
 * GET /v1/form-data/:formId
 */
const getAll = async (req, res) => {
    try {
        const result = await formDataService.getAll(req.params.formId, req.user._id, req.user.role, req.query);
        return response.success({
            res,
            msg: constant.INFO_MSGS.RECORDS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: result,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: error.message.includes('category')
                    ? constant.ERROR_MSGS.NO_ACCESS_CATEGORY
                    : constant.ERROR_MSGS.NO_VIEW_PERMISSION,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Get single form data record
 * GET /v1/form-data/:formId/:dataId
 */
const getById = async (req, res) => {
    try {
        const record = await formDataService.getById(
            req.params.formId,
            req.params.dataId,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.FETCHED,
            status: constant.STATUS_CODE.OK,
            data: record,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.RECORD_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.NO_VIEW_PERMISSION,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Create form data entry
 * POST /v1/form-data/:formId
 */
const create = async (req, res) => {
    try {
        const record = await formDataService.create(
            req.params.formId,
            req.body.data,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.RECORD_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: record,
        });
    } catch (error) {
        console.error('Error in create:', error);
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.NO_ADD_PERMISSION,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        if (error.statusCode === 400 && error.errors) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.VALIDATION_ERROR,
                status: constant.STATUS_CODE.BAD_REQUEST,
                errors: error.errors,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Update form data entry
 * PUT /v1/form-data/:formId/:dataId
 */
const update = async (req, res) => {
    try {
        const record = await formDataService.update(
            req.params.formId,
            req.params.dataId,
            req.body.data,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.RECORD_UPDATED,
            status: constant.STATUS_CODE.OK,
            data: record,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.RECORD_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            const msg = error.message.includes('only edit records you created')
                ? constant.ERROR_MSGS.EDIT_OWN_ONLY
                : constant.ERROR_MSGS.NO_EDIT_PERMISSION;
            return response.error({
                res,
                msg,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        if (error.statusCode === 400 && error.errors) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.VALIDATION_ERROR,
                status: constant.STATUS_CODE.BAD_REQUEST,
                errors: error.errors,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Delete form data entry
 * DELETE /v1/form-data/:formId/:dataId
 */
const remove = async (req, res) => {
    try {
        await formDataService.remove(
            req.params.formId,
            req.params.dataId,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.RECORD_DELETED,
            status: constant.STATUS_CODE.OK,
            data: {},
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.RECORD_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            const msg = error.message.includes('only delete records you created')
                ? constant.ERROR_MSGS.DELETE_OWN_ONLY
                : constant.ERROR_MSGS.NO_DELETE_PERMISSION;
            return response.error({
                res,
                msg,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Get all form data entries using query param
 * GET /v1/form-data?formId=...
 */
const getAllWithQueryId = async (req, res) => {
    try {
        const { formId, ...otherQuery } = req.query;
        const result = await formDataService.getAll(formId, req.user._id, req.user.role, otherQuery);
        return response.success({
            res,
            msg: constant.INFO_MSGS.RECORDS_FETCHED,
            status: constant.STATUS_CODE.OK,
            data: result,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: error.message.includes('category')
                    ? constant.ERROR_MSGS.NO_ACCESS_CATEGORY
                    : constant.ERROR_MSGS.NO_VIEW_PERMISSION,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Create form data entry using body param
 * POST /v1/form-data
 */
const createWithBodyId = async (req, res) => {
    try {
        const record = await formDataService.create(
            req.body.formId,
            req.body.data,
            req.user._id,
            req.user.role
        );
        return response.success({
            res,
            msg: constant.INFO_MSGS.RECORD_CREATED,
            status: constant.STATUS_CODE.CREATED,
            data: record,
        });
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.NO_ADD_PERMISSION,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        if (error.statusCode === 400 && error.errors) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.VALIDATION_ERROR,
                status: constant.STATUS_CODE.BAD_REQUEST,
                errors: error.errors,
            });
        }
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Export form data to Excel
 * GET /v1/form-data/:formId/export
 */
const exportExcel = async (req, res) => {
    try {
        const result = await formDataService.getAll(req.params.formId, req.user._id, req.user.role);

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Form Data');

        // Set columns based on visible fields
        worksheet.columns = result.visibleFields.map(field => ({
            header: field.label,
            key: field._id.toString(),
            width: 20
        }));

        // Add additional columns for metadata if needed (e.g., Created By, Date)
        worksheet.columns = [
            ...worksheet.columns,
            { header: 'Created By', key: 'createdBy_name', width: 20 },
            { header: 'Created At', key: 'createdAt', width: 20 }
        ];

        // Add rows
        result.data.forEach(record => {
            const row = {};
            // Map dynamic data
            record.data.forEach(item => {
                row[item.fieldId] = item.value;
            });
            // Map metadata
            if (record.createdBy) {
                row['createdBy_name'] = record.createdBy.name || record.createdBy.username || record.createdBy.email;
            }
            row['createdAt'] = new Date(record.createdAt).toLocaleString();

            worksheet.addRow(row);
        });

        // Style header row
        worksheet.getRow(1).font = { bold: true };

        // Set response headers
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=form-data-${req.params.formId}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: error.message.includes('category')
                    ? constant.ERROR_MSGS.NO_ACCESS_CATEGORY
                    : constant.ERROR_MSGS.NO_VIEW_PERMISSION,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        console.error('Export Excel Error:', error);
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

/**
 * Export form data to PDF
 * POST /v1/form-data/:formId/export-pdf
 */
const exportPDF = async (req, res) => {
    try {
        const { selectedFields } = req.body;
        const pdfBuffer = await formDataService.exportPDF(
            req.params.formId,
            selectedFields,
            req.user._id,
            req.user.role
        );

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=form-data-${req.params.formId}.pdf`);
        res.send(pdfBuffer);
    } catch (error) {
        if (error.statusCode === 404) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.FORM_NOT_FOUND,
                status: constant.STATUS_CODE.NOT_FOUND,
            });
        }
        if (error.statusCode === 403) {
            return response.error({
                res,
                msg: constant.ERROR_MSGS.NO_VIEW_PERMISSION,
                status: constant.STATUS_CODE.FORBIDDEN,
            });
        }
        console.error('Export PDF Error:', error);
        return response.error({
            res,
            msg: constant.ERROR_MSGS.INTERNAL_SERVER_ERROR,
            status: constant.STATUS_CODE.INTERNAL_SERVER_ERROR,
        });
    }
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
    exportPDF,
    getAllWithQueryId,
    createWithBodyId,
    exportExcel,
};
