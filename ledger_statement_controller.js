const express = require("express");
const router = express.Router();
const Ledger = require("../models/ledger_model");
const LedgerGroup = require("../models/ledger_group_model");
const SalesEntry = require("../models/sales_entry_model");
const SalesReturn = require("../models/sales_return_model");
const Purchase = require("../models/purchase_model");
const RetailPurchase = require("../models/retail_purchase_model");
const PurchaseReturn = require("../models/purchase_return_model");
const Receipt = require("../models/receipt_voucher_model");
const Payment = require("../models/payment_model");
const Journal = require("../models/journal_voucher_model");
const GstExpense = require("../models/gst_expense_voucher_model");
const CreditNoteWo = require("../models/credit_note_voucher_model");
const DebitNoteWo = require("../models/debit_note_voucher_model");
const Contra = require("../models/contra_voucher_model");
const PurchaseBillModel = require("../models/purchase_bills_models");
const SalesBillModel = require("../models/sales_bills_model");
const mongoose = require("mongoose");
const moment = require("moment");

// const getLedgerEntries = async (req, res) => {
//   const { party, companyCode } = req.params;
//   const {
//     voucherType,
//     entriesType,
//     startDate,
//     endDate,
//     subLedgerId,
//     amountGreater,
//     amountLess,
//     narration,
//   } = req.query;

//   if (!party) {
//     return res.status(400).json({ message: "Ledger ID is required" });
//   }

//   if (!companyCode) {
//     return res.status(400).json({ message: "Company code is required" });
//   }

//   const parsedStartDate = startDate ? new Date(startDate) : null;
//   const parsedEndDate = endDate ? new Date(endDate) : null;

//   try {
//     const ledger = await Ledger.findById(party).populate("ledgerGroup").exec();
//     if (!ledger || !ledger.ledgerGroup?.name) {
//       return res
//         .status(404)
//         .json({ message: "Ledger or Ledger Group not found" });
//     }

//     const ledgerGroupName = ledger.ledgerGroup.name;

//     const queryMap = {
//       Customers: [
//         {
//           model: SalesEntry,
//           type: "BILL OF SUPPLY",
//           field: "party",
//           voucherType: "BS",
//         },
//         {
//           model: SalesReturn,
//           type: "Sales Return",
//           field: "ledger",
//           voucherType: "SR",
//         },
//         {
//           model: Receipt,
//           type: "Receipt",
//           field: "entries.ledger",
//           voucherType: "RCPT",
//         },
//         {
//           model: Journal,
//           type: "Journal",
//           field: "entries.ledger",
//           voucherType: "JRN",
//         },
//         {
//           model: GstExpense,
//           type: "GST Expense",
//           field: "entries.ledger",
//           voucherType: "GEXP",
//         },
//         {
//           model: CreditNoteWo,
//           type: "Credit Note wo Stock",
//           field: "entries.ledger",
//           voucherType: "CNAV",
//         },
//         {
//           model: DebitNoteWo,
//           type: "Debit Note wo Stock",
//           field: "entries.ledger",
//           voucherType: "DNAV",
//         },
//       ],
//       VENDOR: [
//         {
//           model: Purchase,
//           type: "Tax Purchase",
//           field: "ledger",
//           voucherType: "TP",
//         },
//         {
//           model: RetailPurchase,
//           type: "Retail Purchase",
//           field: "ledger",
//           voucherType: "RP",
//         },
//         {
//           model: PurchaseReturn,
//           type: "Purchase Return",
//           field: "ledger",
//           voucherType: "PR",
//         },
//         {
//           model: Payment,
//           type: "Payment",
//           field: "entries.ledger",
//           voucherType: "PYM",
//         },
//         {
//           model: Journal,
//           type: "Journal",
//           field: "entries.ledger",
//           voucherType: "JRN",
//         },
//         {
//           model: GstExpense,
//           type: "GST Expense",
//           field: "entries.ledger",
//           voucherType: "GEXP",
//         },
//         {
//           model: CreditNoteWo,
//           type: "Credit Note wo Stock",
//           field: "entries.ledger",
//           voucherType: "CNAV",
//         },
//         {
//           model: DebitNoteWo,
//           type: "Debit Note wo Stock",
//           field: "entries.ledger",
//           voucherType: "DNAV",
//         },
//       ],
//       "Sundry Debtors": [
//         {
//           model: Purchase,
//           type: "Tax Purchase",
//           field: "ledger",
//           voucherType: "RP",
//         },
//         {
//           model: RetailPurchase,
//           type: "Retail Purchase",
//           field: "ledger",
//           voucherType: "RP",
//         },
//         {
//           model: PurchaseReturn,
//           type: "Purchase Return",
//           field: "ledger",
//           voucherType: "PR",
//         },
//         {
//           model: Payment,
//           type: "Payment",
//           field: "entries.ledger",
//           voucherType: "PYM",
//         },
//         {
//           model: Journal,
//           type: "Journal",
//           field: "entries.ledger",
//           voucherType: "JRN",
//         },
//         {
//           model: GstExpense,
//           type: "GST Expense",
//           field: "entries.ledger",
//           voucherType: "GEXP",
//         },
//         {
//           model: CreditNoteWo,
//           type: "Credit Note wo Stock",
//           field: "entries.ledger",
//           voucherType: "CNAV",
//         },
//         {
//           model: DebitNoteWo,
//           type: "Debit Note wo Stock",
//           field: "entries.ledger",
//           voucherType: "DNAV",
//         },
//       ],
//     };

//     let groupQueries = queryMap[ledgerGroupName];
//     if (!groupQueries) {
//       return res.status(400).json({ message: "Invalid ledger group name." });
//     }

//     // Apply voucherType filter if provided
//     if (voucherType) {
//       groupQueries = groupQueries.filter(
//         (entry) => entry.type.toUpperCase() === voucherType.toUpperCase()
//       );

//       // If no matching voucher type is found, return empty data
//       if (groupQueries.length === 0) {
//         return res.status(200).json({
//           message: "No matching voucher type found",
//           data: [],
//         });
//       }
//     }

//     const applyEntriesTypeFilter = (query, type) => {
//       if (!entriesType || entriesType.toUpperCase() === "ALL") {
//         return query; // No filtering for "ALL"
//       }

//       const isCustomer = ledgerGroupName === "Customers";
//       const isVendor = ledgerGroupName === "VENDOR";

//       if (entriesType.toUpperCase() === "DEBIT") {
//         if (isCustomer && (type === "Receipt" || type === "Sales Return"))
//           return null;
//         if (isVendor && ["Retail Purchase", "Tax Purchase"].includes(type))
//           return null;

//         if (
//           [
//             "Journal",
//             "GST Expense",
//             "Credit Note wo Stock",
//             "Debit Note wo Stock",
//           ].includes(type)
//         ) {
//           query["entries"] = {
//             $elemMatch: { ledger: party, debit: { $gt: 0 } },
//           };
//         }
//       }

//       if (entriesType.toUpperCase() === "CREDIT") {
//         if (isCustomer && type === "BILL OF SUPPLY") return null;
//         if (isVendor && (type === "Purchase Return" || type === "Payment"))
//           return null;

//         if (
//           [
//             "Journal",
//             "GST Expense",
//             "Credit Note wo Stock",
//             "Debit Note wo Stock",
//           ].includes(type)
//         ) {
//           query["entries"] = {
//             $elemMatch: { ledger: party, credit: { $gt: 0 } },
//           };
//         }
//         if (subLedgerId) {
//           query.entries = {
//             $elemMatch: {
//               ledger: subLedgerId,
//             },
//           };
//         }
//       }

//       return query; // Default return query if no filtering applies
//     };
//     // const applyEntriesTypeFilter = (query, type) => {
//     //   if (!entriesType || entriesType.toUpperCase() === "ALL") {
//     //     return query; // No filtering for "ALL"
//     //   }

//     //   const isCustomer = ledgerGroupName === "Customers";
//     //   const isVendor = ledgerGroupName === "VENDOR";

//     //   // Initialize entry match criteria
//     //   let entryMatchCriteria = {};

//     //   if (entriesType.toUpperCase() === "DEBIT") {
//     //     if (isCustomer && (type === "Receipt" || type === "Sales Return"))
//     //       return null;
//     //     if (isVendor && type === "Retail Purchase") return null;

//     //     entryMatchCriteria = {
//     //       account: "Dr",
//     //       debit: { $gt: 0 },
//     //       ledger: party,
//     //     };
//     //   }

//     //   if (entriesType.toUpperCase() === "CREDIT") {
//     //     if (isCustomer && type === "BILL OF SUPPLY") return null;
//     //     if (isVendor && (type === "Purchase Return" || type === "Payment"))
//     //       return null;

//     //     entryMatchCriteria = {
//     //       account: "Cr",
//     //       credit: { $gt: 0 },
//     //       ledger: party,
//     //     };
//     //   }

//     //   // Apply the constructed entry match criteria to the query
//     //   if (subLedgerId) {
//     //     query.entries = {
//     //         $elemMatch: {
//     //             ...entryMatchCriteria,
//     //             ledger: subLedgerId
//     //         }
//     //     };
//     // }
//     //   return query; // Return the updated query
//     // };

//     const applyDateFilter = (query) => {
//       if (parsedStartDate && parsedEndDate) {
//         query.$expr = {
//           $and: [
//             {
//               $gte: [
//                 {
//                   $dateFromString: {
//                     dateString: "$date",
//                     format: "%d/%m/%Y",
//                   },
//                 },
//                 parsedStartDate,
//               ],
//             },
//             {
//               $lte: [
//                 {
//                   $dateFromString: {
//                     dateString: "$date",
//                     format: "%d/%m/%Y",
//                   },
//                 },
//                 new Date(parsedEndDate.getTime() + 86400000),
//               ],
//             },
//           ],
//         };
//       }
//       return query;
//     };

// const applySubLedgerFilter = (query) => {
//   if (subLedgerId) {
//     query["entries"] = {
//       ...query["entries"],
//       $elemMatch: { ledger: subLedgerId },
//     };
//   }
//   return query;
// };

//     const applyAmountFilter = (query) => {
//       if (amountGreater || amountLess) {
//         query.$or = [
//           {
//             $expr: {
//               $and: [
//                 amountGreater
//                   ? {
//                       $gte: [
//                         { $toDouble: "$totalamount" },
//                         Number(amountGreater),
//                       ],
//                     }
//                   : {},
//                 amountLess
//                   ? {
//                       $lte: [{ $toDouble: "$totalamount" }, Number(amountLess)],
//                     }
//                   : {},
//               ],
//             },
//           },
//           {
//             $expr: {
//               $and: [
//                 amountGreater
//                   ? {
//                       $gte: [
//                         { $toDouble: "$totalAmount" },
//                         Number(amountGreater),
//                       ],
//                     }
//                   : {},
//                 amountLess
//                   ? {
//                       $lte: [{ $toDouble: "$totalAmount" }, Number(amountLess)],
//                     }
//                   : {},
//               ],
//             },
//           },
//         ];
//       }
//       return query;
//     };

//     const applyNarrationFilter = (query, type) => {
//       if (!narration) return query;

//       const searchRegex = new RegExp(narration, "i");

//       if (type === "BILL OF SUPPLY") {
//         query["remark"] = { $regex: searchRegex, $ne: "" };
//       } else if (
//         ["Retail Purchase", "Sales Return", "Purchase Return"].includes(type)
//       ) {
//         query["remarks"] = { $regex: searchRegex, $ne: "" };
//       } else if (
//         [
//           "Receipt",
//           "Payment",
//           "Journal",
//           "GST Expense",
//           "Credit Note wo Stock",
//           "Debit Note wo Stock",
//         ].includes(type)
//       ) {
//         query["narration"] = { $regex: searchRegex, $ne: "" };
//       }

//       return query;
//     };

//     let combinedResults = [];
//     for (const { model, field, type, voucherType } of groupQueries) {
//       let query = { companyCode, [field]: party };

//       query = applyDateFilter(query);
//       query = applySubLedgerFilter(query);
//       query = applyEntriesTypeFilter(query, type);
//       if (!query) continue;
//       query = applyAmountFilter(query);
//       query = applyNarrationFilter(query, type);

//       const records = await model.find(query).lean();

//       combinedResults = combinedResults.concat(
//         records.map((record) => ({
//           ...record,
//           type: type,
//           voucherType: voucherType,
//         }))
//       );
//     }

//     console.log(combinedResults.length + " entries found.");
//     res.status(200).json({
//       message: "Ledger entries fetched successfully",
//       data: combinedResults,
//     });
//   } catch (error) {
//     console.error("Error fetching ledger entries:", error);
//     res.status(500).json({ message: "Internal server error." });
//   }
// };

const getLedgerEntries = async (req, res) => {
  const { party, companyCode } = req.params;
  const {
    voucherType,
    entriesType,
    startDate,
    endDate,
    subLedgerId,
    amountGreater,
    amountLess,
    narration,
  } = req.query;

  if (!party || !companyCode) {
    return res.status(400).json({
      message: !party ? "Ledger ID is required" : "Company code is required",
    });
  }

  const parsedStartDate = startDate ? new Date(startDate) : null;
  const parsedEndDate = endDate ? new Date(endDate) : null;

  const allModels = [
    {
      model: SalesEntry,
      type: "Tax Invoice",
      field: "party",
      voucherType: "TI",
    },
    {
      model: SalesReturn,
      type: "Sales Return",
      field: "ledger",
      voucherType: "SR",
    },
    {
      model: Receipt,
      type: "Receipt",
      field: "entries.ledger",
      voucherType: "RCPT",
    },
    {
      model: Purchase,
      type: "Tax Purchase",
      field: "ledger",
      voucherType: "TP",
    },
    {
      model: RetailPurchase,
      type: "Retail Purchase",
      field: "ledger",
      voucherType: "RP",
    },
    {
      model: PurchaseReturn,
      type: "Purchase Return",
      field: "ledger",
      voucherType: "PR",
    },
    {
      model: Payment,
      type: "Payment",
      field: "entries.ledger",
      voucherType: "PYM",
    },
    {
      model: Journal,
      type: "Journal",
      field: "entries.ledger",
      voucherType: "JRN",
    },
    {
      model: GstExpense,
      type: "GST Expense",
      field: "entries.ledger",
      voucherType: "GEXP",
    },
    {
      model: Contra,
      type: "Contra",
      field: "entries.ledger",
      voucherType: "CNT",
    },
    {
      model: CreditNoteWo,
      type: "Credit Note wo Stock",
      field: "entries.ledger",
      voucherType: "CNAV",
    },
    {
      model: DebitNoteWo,
      type: "Debit Note wo Stock",
      field: "entries.ledger",
      voucherType: "DNAV",
    },
  ];

  const filteredModels = voucherType
    ? allModels.filter(
        (entry) => entry.type.toUpperCase() === voucherType.toUpperCase()
      )
    : allModels;

  if (voucherType && filteredModels.length === 0) {
    return res
      .status(200)
      .json({ message: "No matching voucher type found", data: [] });
  }

  const buildDateFilter = () => {
    if (!parsedStartDate || !parsedEndDate) return {};
    return {
      $expr: {
        $and: [
          {
            $gte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              parsedStartDate,
            ],
          },
          {
            $lte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              new Date(parsedEndDate.getTime() + 86400000),
            ],
          },
        ],
      },
    };
  };

  const buildSubLedgerFilter = () => {
    if (!subLedgerId) return null;
    return {
      $and: [
        { entries: { $elemMatch: { ledger: party } } },
        { entries: { $elemMatch: { ledger: subLedgerId } } },
      ],
    };
  };

  const buildAmountFilter = () => {
    const filters = [];
    if (amountGreater || amountLess) {
      const amountFields = ["totalamount", "totalAmount"];
      for (const field of amountFields) {
        const expr = [];
        if (amountGreater)
          expr.push({
            $gte: [{ $toDouble: `$${field}` }, Number(amountGreater)],
          });
        if (amountLess)
          expr.push({ $lte: [{ $toDouble: `$${field}` }, Number(amountLess)] });
        filters.push({ $expr: { $and: expr } });
      }
    }
    return filters.length > 0 ? { $or: filters } : {};
  };

  const buildEntriesTypeFilter = (type) => {
    if (!entriesType || entriesType.toUpperCase() === "ALL") return {};

    const isDebit = entriesType.toUpperCase() === "DEBIT";
    const isCredit = entriesType.toUpperCase() === "CREDIT";

    if (["JRN", "GEXP", "CNAV", "DNAV", "RCPT", "PYM", "CNT"].includes(type)) {
      return {
        entries: {
          $elemMatch: {
            ledger: party,
            ...(isDebit ? { debit: { $gt: 0 } } : {}),
            ...(isCredit ? { credit: { $gt: 0 } } : {}),
          },
        },
      };
    }

    if (isDebit && ["SR", "TP", "RP"].includes(type)) return null;
    if (isCredit && ["TI", "PR"].includes(type)) return null;

    return {};
  };

  const buildNarrationFilter = (type) => {
    if (!narration) return {};
    const regex = new RegExp(narration, "i");
    if (type === "Tax Invoice") return { remark: { $regex: regex, $ne: "" } };
    if (["Retail Purchase", "Sales Return", "Purchase Return"].includes(type)) {
      return { remarks: { $regex: regex, $ne: "" } };
    }
    return { narration: { $regex: regex, $ne: "" } };
  };

  try {
    const dateFilter = buildDateFilter();
    const subLedgerFilter = buildSubLedgerFilter();
    const amountFilter = buildAmountFilter();

    const promises = filteredModels.map(
      ({ model, field, type, voucherType }) => {
        const entriesFilter = buildEntriesTypeFilter(voucherType);
        if (entriesFilter === null) return [];
        let baseQuery = { companyCode };

        if (field.includes("entries.ledger")) {
          baseQuery.entries = { $elemMatch: { ledger: party } };
        } else {
          baseQuery[field] = party;
        }

        const narrationFilter = buildNarrationFilter(type);

        const finalQuery = {
          ...baseQuery,
          ...dateFilter,
          ...amountFilter,
          ...narrationFilter,
          ...entriesFilter,
        };

        // For Skip Entries If The Type is Cash
        if (["TI", "SR", "TP", "RP", "PR"].includes(voucherType)) {
          finalQuery["type"] = { $not: /^cash$/i };
        }

        if (subLedgerFilter) {
          finalQuery["$and"] = [
            ...(finalQuery["$and"] || []),
            ...subLedgerFilter["$and"],
          ];
        }

        return model
          .find(finalQuery)
          .lean()
          .then((records) =>
            records.map((record) => ({
              ...record,
              type,
              voucherType,
            }))
          );
      }
    );

    const results = await Promise.all(promises);
    const combinedResults = results.flat();

    combinedResults.sort((a, b) => {
      const [d1, m1, y1] = a.date.split("/").map(Number);
      const [d2, m2, y2] = b.date.split("/").map(Number);
      return new Date(y1, m1 - 1, d1) - new Date(y2, m2 - 1, d2);
    });

    res.status(200).json({
      message: "Ledger entries fetched successfully",
      data: combinedResults,
    });
  } catch (error) {
    console.error("Error fetching ledger entries:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

const getLedgerPeriodicSummary = async (req, res) => {
  const { party, companyCode } = req.params;
  const { startDate, endDate, type } = req.query; // Accept 'type' as a query parameter

  if (!party || !companyCode) {
    return res.status(400).json({ message: "Missing required parameters" });
  }

  // Parse and validate start and end dates
  const parsedStartDate = new Date(startDate);
  const parsedEndDate = new Date(endDate);

  if (
    isNaN(parsedStartDate.getTime()) ||
    isNaN(parsedEndDate.getTime()) ||
    parsedStartDate > parsedEndDate
  ) {
    return res.status(400).json({ message: "Invalid date range" });
  }

  const summary = {};
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const models = [
    { model: Journal, field: "entries.ledger", type: "t" },
    { model: Contra, field: "entries.ledger", type: "t" },
    { model: GstExpense, field: "entries.ledger", type: "t" },
    { model: CreditNoteWo, field: "entries.ledger", type: "t" },
    { model: DebitNoteWo, field: "entries.ledger", type: "t" },
    { model: Payment, field: "entries.ledger", type: "t" },
    { model: Receipt, field: "entries.ledger", type: "t" },
    { model: SalesEntry, field: "party", type: "debit" },
    { model: PurchaseReturn, field: "ledger", type: "debit" },
    { model: Purchase, field: "ledger", type: "credit" },
    { model: SalesReturn, field: "ledger", type: "credit" },
    { model: RetailPurchase, field: "ledger", type: "credit" },
  ];

  const applyDateFilter = (query) => {
    if (parsedStartDate && parsedEndDate) {
      query.$expr = {
        $and: [
          {
            $gte: [
              {
                $dateFromString: {
                  dateString: "$date",
                  format: "%d/%m/%Y",
                },
              },
              parsedStartDate,
            ],
          },
          {
            $lte: [
              {
                $dateFromString: {
                  dateString: "$date",
                  format: "%d/%m/%Y",
                },
              },
              new Date(parsedEndDate.getTime() + 86400000),
            ],
          },
        ],
      };
    }
    return query;
  };

  const initializeSummary = (type) => {
    if (type === "Daily") {
      const currentDate = new Date(parsedStartDate);
      while (currentDate <= parsedEndDate) {
        const day = String(currentDate.getDate()).padStart(2, "0");
        const month = String(currentDate.getMonth() + 1).padStart(2, "0");
        const yearShort = String(currentDate.getFullYear()).slice(-2);
        const dateKey = `${day}-${month}-${yearShort}`;

        summary[dateKey] = {
          name: dateKey,
          totalDebit: 0,
          totalCredit: 0,
          startDate: currentDate.toLocaleDateString("en-GB"),
          endDate: currentDate.toLocaleDateString("en-GB"),
        };

        currentDate.setDate(currentDate.getDate() + 1);
      }
    } else if (type === "Quarterly") {
      const quarterNames = ["Jan-Mar", "Apr-Jun", "Jul-Sep", "Oct-Dec"];
      let startYear = parsedStartDate.getFullYear();
      let endYear = parsedEndDate.getFullYear();

      for (let year = startYear; year <= endYear; year++) {
        for (let i = 0; i < 4; i++) {
          const startMonth = i * 3;
          const endMonth = startMonth + 2;

          const startDate = new Date(year, startMonth, 1);
          const endDate = new Date(year, endMonth + 1, 0);

          if (endDate < parsedStartDate || startDate > parsedEndDate) continue;

          const quarterKey = `${quarterNames[i]}`;
          summary[quarterKey] = {
            name: quarterKey,
            totalDebit: 0,
            totalCredit: 0,
            startDate: startDate.toLocaleDateString("en-GB"),
            endDate: endDate.toLocaleDateString("en-GB"),
          };
        }
      }
    } else if (type === "Total") {
      const [startDay, startMonth, startYear] = parsedStartDate
        .toLocaleDateString("en-GB")
        .split("/");
      const [endDay, endMonth, endYear] = parsedEndDate
        .toLocaleDateString("en-GB")
        .split("/");
      const totalName = `${
        monthNames[parseInt(startMonth, 10) - 1]
      }-${startYear} - ${monthNames[parseInt(endMonth, 10) - 1]}-${endYear}`;

      summary["Total"] = {
        name: totalName,
        totalDebit: 0,
        totalCredit: 0,
        startDate: parsedStartDate.toLocaleDateString("en-GB"),
        endDate: parsedEndDate.toLocaleDateString("en-GB"),
      };
    } else if (type === "Weekly") {
      let startDate = new Date(parsedStartDate);

      while (startDate <= parsedEndDate) {
        let endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);

        if (endDate > parsedEndDate) {
          endDate = new Date(parsedEndDate);
        }

        const startDay = String(startDate.getDate()).padStart(2, "0");
        const startMonth = monthNames[startDate.getMonth()];
        const endDay = String(endDate.getDate()).padStart(2, "0");
        const endMonth = monthNames[endDate.getMonth()];
        const yearShort = String(startDate.getFullYear()).slice(-2);

        const weekKey = `${startDay}-${startMonth} - ${endDay}-${endMonth}`;

        summary[weekKey] = {
          name: weekKey,
          totalDebit: 0,
          totalCredit: 0,
          startDate: startDate.toLocaleDateString("en-GB"),
          endDate: endDate.toLocaleDateString("en-GB"),
        };

        startDate.setDate(startDate.getDate() + 7);
      }
    } else {
      const monthStart = new Date(
        parsedStartDate.getFullYear(),
        parsedStartDate.getMonth(),
        1
      );
      const monthEnd = new Date(
        parsedEndDate.getFullYear(),
        parsedEndDate.getMonth() + 1,
        0
      );
      const currentDate = new Date(monthStart);
      while (currentDate <= monthEnd) {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const monthKey = `${monthNames[month]}-${String(year).slice(-2)}`;

        summary[monthKey] = {
          name: monthKey,
          totalDebit: 0,
          totalCredit: 0,
          startDate: new Date(year, month, 1).toLocaleDateString("en-GB"),
          endDate: new Date(year, month + 1, 0).toLocaleDateString("en-GB"),
        };

        currentDate.setMonth(currentDate.getMonth() + 1);
      }
    }
  };

  const processEntries = (entries, entryType) => {
    const getQuarter = (month) => {
      if (month >= 1 && month <= 3) return "Jan-Mar";
      if (month >= 4 && month <= 6) return "Apr-Jun";
      if (month >= 7 && month <= 9) return "Jul-Sep";
      return "Oct-Dec";
    };

    const getWeekRange = (dateString) => {
      const [day, month, year] = dateString.split("/").map(Number);
      const date = new Date(year, month - 1, day);

      let startDate = new Date(parsedStartDate);
      while (startDate <= parsedEndDate) {
        let endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);

        // Ensure we do not exceed the given end date
        if (endDate > parsedEndDate) {
          endDate = new Date(parsedEndDate); // Limit to available range
        }

        if (date >= startDate && date <= endDate) {
          // Format dates to match the required format
          const format = (d) =>
            `${String(d.getDate()).padStart(2, "0")}-${
              monthNames[d.getMonth()]
            }`;

          return `${format(startDate)} - ${format(endDate)}`;
        }

        startDate.setDate(startDate.getDate() + 7); // Move to the next week
      }

      return "";
    };

    entries.forEach((entry) => {
      if (entryType === "t" && entry.entries) {
        entry.entries.forEach((subEntry) => {
          if (subEntry.ledger.equals(party)) {
            const amount = Number(subEntry.debit || subEntry.credit || 0);
            const transactionType =
              subEntry.account === "Dr" ? "debit" : "credit";

            const dateParts = entry.date.split("/");
            const month = parseInt(dateParts[1], 10);
            const year = dateParts[2].slice(-2);

            const dateKey =
              type === "Daily"
                ? `${String(dateParts[0]).padStart(2, "0")}-${String(
                    dateParts[1]
                  ).padStart(2, "0")}-${year}`
                : type === "Weekly"
                ? getWeekRange(entry.date)
                : type === "Quarterly"
                ? `${getQuarter(month)}`
                : `${monthNames[month - 1]}-${year}`;

            if (summary[dateKey]) {
              if (transactionType === "debit") {
                summary[dateKey].totalDebit += amount;
              } else {
                summary[dateKey].totalCredit += amount;
              }
            }
            if (summary["Total"]) {
              summary["Total"].totalDebit +=
                transactionType === "debit" ? amount : 0;
              summary["Total"].totalCredit +=
                transactionType === "credit" ? amount : 0;
            }
          }
        });
      } else {
        const amount = Number(entry.totalamount || entry.totalAmount || 0);
        const dateParts = entry.date.split("/");
        const month = parseInt(dateParts[1], 10);
        const year = dateParts[2].slice(-2);

        const dateKey =
          type === "Daily"
            ? `${String(dateParts[0]).padStart(2, "0")}-${String(
                dateParts[1]
              ).padStart(2, "0")}-${year}`
            : type === "Weekly"
            ? getWeekRange(entry.date)
            : type === "Quarterly"
            ? `${getQuarter(month)}`
            : `${monthNames[month - 1]}-${year}`;

        if (summary[dateKey]) {
          if (entryType === "debit") {
            summary[dateKey].totalDebit += amount;
          } else if (entryType === "credit") {
            summary[dateKey].totalCredit += amount;
          }
        }
        if (summary["Total"]) {
          summary["Total"].totalDebit += entryType === "debit" ? amount : 0;
          summary["Total"].totalCredit += entryType === "credit" ? amount : 0;
        }
      }
    });
  };

  try {
    const results = await Promise.all(
      models.map(({ model, field }) => {
        const query = {
          companyCode,
          [field]: party,
        };
        const dateFilteredQuery = applyDateFilter(query);
        return model.find(dateFilteredQuery).lean();
      })
    );

    // Initialize the summary for the specified type (Daily or Monthly)
    initializeSummary(type);

    // Process each model's results
    results.forEach((entries, i) => {
      const entryType = models[i].type;
      processEntries(entries, entryType);
    });

    const sortedSummary = Object.values(summary).sort((a, b) => {
      const dateA = new Date(a.startDate.split("/").reverse().join("-"));
      const dateB = new Date(b.startDate.split("/").reverse().join("-"));

      return dateA - dateB;
    });
    console.log(sortedSummary.length);
    res.status(200).json({
      message: `Ledger ${
        type === "Daily" ? "daily" : "monthly"
      } summary fetched successfully`,
      data: sortedSummary,
    });
  } catch (error) {
    console.error("Error fetching ledger summary:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

// const getLedgerGroupSummary = async (req, res) => {
//   const { ledgerGroupId, companyCode } = req.params;
//   const {
//     startDate,
//     endDate,
//     ledgerId,
//     entries,
//     includeZeroBalance,
//     negativeBalance,
//   } = req.query;

//   if (!ledgerGroupId) {
//     return res.status(400).json({ message: "Ledger Group ID is required" });
//   }
//   if (!companyCode) {
//     return res.status(400).json({ message: "Company code is required" });
//   }

//   const parsedStartDate = new Date(startDate);
//   const parsedEndDate = new Date(endDate);

//   if (
//     isNaN(parsedStartDate.getTime()) ||
//     isNaN(parsedEndDate.getTime()) ||
//     parsedStartDate > parsedEndDate
//   ) {
//     return res.status(400).json({ message: "Invalid date range" });
//   }

//   try {
//     let ledgerFilter = { ledgerGroup: ledgerGroupId };
//     if (ledgerId) {
//       ledgerFilter._id = ledgerId;
//     }

//     const ledgers = await Ledger.find(ledgerFilter).exec();
//     if (!ledgers.length) {
//       return res
//         .status(200)
//         .json({ message: "No ledgers found for this group." });
//     }

//     const ledgerIds = ledgers.map((ledger) => ledger._id.toString());
//     const ledgerBalances = Object.fromEntries(
//       ledgers.map((ledger) => [
//         ledger._id.toString(),
//         {
//           ledgerId: ledger._id,
//           name: ledger.name,
//           closingAmount: 0,
//           closingDebit: 0,
//           closingCredit: 0,
//         },
//       ])
//     );

//     const financialTransactions = [
//       Journal,
//       Contra,
//       Receipt,
//       Payment,
//       GstExpense,
//       CreditNoteWo,
//       DebitNoteWo,
//     ];
//     const salesPurchaseTransactions = [
//       SalesEntry,
//       SalesReturn,
//       Purchase,
//       RetailPurchase,
//       PurchaseReturn,
//     ];

//     const applyDateFilter = (query) => {
//       if (parsedStartDate && parsedEndDate) {
//         query.$expr = {
//           $and: [
//             {
//               $gte: [
//                 {
//                   $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
//                 },
//                 parsedStartDate,
//               ],
//             },
//             {
//               $lte: [
//                 {
//                   $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
//                 },
//                 new Date(parsedEndDate.getTime() + 86400000),
//               ],
//             },
//           ],
//         };
//       }
//       return query;
//     };

//     for (const model of salesPurchaseTransactions) {
//       const query = applyDateFilter({ companyCode });
//       query.$or = [
//         { party: { $in: ledgerIds } },
//         { ledger: { $in: ledgerIds } },
//       ];
//       if (ledgerId) {
//         query.$or = [{ party: ledgerId }, { ledger: ledgerId }];
//       }

//       const records = await model.find(query).lean();

//       for (const record of records) {
//         const amount =
//           Number(record.totalamount) || Number(record.totalAmount) || 0;
//         let ledgerIdToUpdate =
//           model === SalesEntry ? record.party : record.ledger;
//         if (!ledgerIdToUpdate || !ledgerBalances[ledgerIdToUpdate]) continue;

//         if (model === SalesEntry) {
//           ledgerBalances[ledgerIdToUpdate].closingAmount += amount;
//         } else if (model === SalesReturn) {
//           ledgerBalances[ledgerIdToUpdate].closingAmount -= amount;
//         } else if (model === Purchase) {
//           ledgerBalances[ledgerIdToUpdate].closingAmount -= amount;
//         } else if (model === RetailPurchase) {
//           ledgerBalances[ledgerIdToUpdate].closingAmount -= amount;
//         } else if (model === PurchaseReturn) {
//           ledgerBalances[ledgerIdToUpdate].closingAmount += amount;
//         }
//       }
//     }
//     for (const model of financialTransactions) {
//       const query = applyDateFilter({
//         companyCode,
//         "entries.ledger": ledgerId ? ledgerId : { $in: ledgerIds },
//       });

//       const records = await model.find(query).lean();

//       for (const record of records) {
//         for (const entry of record.entries || []) {
//           const ledgerIdToUpdate = entry.ledger?.toString();

//           if (!ledgerIdToUpdate || !ledgerBalances[ledgerIdToUpdate]) continue;

//           const debitAmount = Number(entry.debit || 0);
//           const creditAmount = Number(entry.credit || 0);

//           // Apply debit and credit accurately
//           if (debitAmount > 0) {
//             ledgerBalances[ledgerIdToUpdate].closingAmount += debitAmount;
//           }
//           if (creditAmount > 0) {
//             ledgerBalances[ledgerIdToUpdate].closingAmount -= creditAmount;
//           }
//         }
//       }
//     }

//     // Convert closingAmount into closingDebit & closingCredit
//     Object.values(ledgerBalances).forEach((ledger) => {
//       if (ledger.closingAmount > 0) {
//         ledger.closingDebit = ledger.closingAmount;
//         ledger.closingCredit = 0;
//       } else if (ledger.closingAmount < 0) {
//         ledger.closingCredit = Math.abs(ledger.closingAmount);
//         ledger.closingDebit = 0;
//       }
//       delete ledger.closingAmount;
//     });

//     // Apply the new filter based on 'entries'
//     let filteredLedgers = Object.values(ledgerBalances);
//     if (entries === "Debit") {
//       filteredLedgers = filteredLedgers.filter(
//         (ledger) => ledger.closingDebit > 0
//       );
//     } else if (entries === "Credit") {
//       filteredLedgers = filteredLedgers.filter(
//         (ledger) => ledger.closingCredit > 0
//       );
//     }

//     if (includeZeroBalance !== "true") {
//       filteredLedgers = filteredLedgers.filter(
//         (ledger) => ledger.closingDebit !== 0 || ledger.closingCredit !== 0
//       );
//     }
//     if (negativeBalance === "true") {
//       filteredLedgers = filteredLedgers.filter(
//         (ledger) => ledger.closingCredit > 0
//       );
//     }

//     res.status(200).json({
//       message: "Ledger Group Summary fetched successfully",
//       data: filteredLedgers,
//     });
//   } catch (error) {
//     console.error("Error fetching ledger group summary:", error);
//     res.status(500).json({ message: "Internal server error." });
//   }
// };

const getLedgerGroupSummary = async (req, res) => {
  const { ledgerGroupId, companyCode, ownerId } = req.params;
  const {
    startDate,
    endDate,
    ledgerId,
    entries,
    includeZeroBalance,
    negativeBalance,
  } = req.query;

  if (!ledgerGroupId || !companyCode) {
    return res
      .status(400)
      .json({ message: "Ledger Group ID and Company code are required" });
  }

  const parsedStartDate = new Date(startDate);
  const parsedEndDate = new Date(endDate);
  if (isNaN(parsedStartDate) || isNaN(parsedEndDate)) {
    return res.status(400).json({ message: "Invalid date range" });
  }

  try {
    const salesModels = [
      SalesEntry,
      SalesReturn,
      Purchase,
      RetailPurchase,
      PurchaseReturn,
    ];
    const journalModels = [
      Journal,
      Contra,
      Receipt,
      Payment,
      GstExpense,
      CreditNoteWo,
      DebitNoteWo,
    ];

    const getAllNestedLedgerGroupIds = async (parentId) => {
      const visited = new Set();
      const queue = [parentId];
      while (queue.length) {
        const current = queue.shift();
        if (!visited.has(current)) {
          visited.add(current);
          const children = await LedgerGroup.find({
            primaryGroup: current,
          }).lean();
          children.forEach((child) => queue.push(child._id.toString()));
        }
      }
      return Array.from(visited);
    };

    const isParentGroup = await LedgerGroup.exists({
      primaryGroup: ledgerGroupId,
    });
    const allGroupIds = isParentGroup
      ? await getAllNestedLedgerGroupIds(ledgerGroupId)
      : [ledgerGroupId];

    const ledgerFilter = {
      ledgerGroup: { $in: allGroupIds },
      ...(ownerId && { ownerId }),
    };
    if (ledgerId) ledgerFilter._id = ledgerId;

    const ledgers = await Ledger.find(ledgerFilter).lean();
if (!ledgers.length) {
  return res.status(200).json({
    message: "No ledgers found for this group.",
    data: [],
  });
}


    const ledgerMap = {};
    const ledgerIds = ledgers.map((l) => {
      const isDr = l.ledgerType === "Dr";
      const opening = Number(l.openingBalance || 0);
      ledgerMap[l._id.toString()] = {
        id: l._id.toString(),
        name: l.name,
        printname: l.printName,
        mobile: l.mobile,
        groupId: l.ledgerGroup?.toString(),
        openingDebit: isDr ? opening : 0,
        openingCredit: !isDr ? opening : 0,
        closingAmount: 0,
        closingDebit: 0,
        closingCredit: 0,
      };
      return l._id.toString();
    });

    const buildDateExpr = () => ({
      $and: [
        {
          $gte: [
            { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
            parsedStartDate,
          ],
        },
        {
          $lte: [
            { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
            new Date(parsedEndDate.getTime() + 86400000),
          ],
        },
      ],
    });

    const processSalesPurchase = async () => {
      for (const model of salesModels) {
        const query = {
          companyCode,
          $expr: buildDateExpr(),
          $or: ledgerId
            ? [{ party: ledgerId }, { ledger: ledgerId }]
            : [{ party: { $in: ledgerIds } }, { ledger: { $in: ledgerIds } }],
        };

        const records = await model.find(query).lean();
        for (const record of records) {
          const amount = Number(record.totalamount || record.totalAmount || 0);
          const targetLedgerId =
            model === SalesEntry
              ? record.party?.toString()
              : record.ledger?.toString();
          if (!ledgerMap[targetLedgerId]) continue;

          if ([SalesEntry, PurchaseReturn].includes(model)) {
            ledgerMap[targetLedgerId].closingAmount += amount;
          } else if ([SalesReturn, Purchase, RetailPurchase].includes(model)) {
            ledgerMap[targetLedgerId].closingAmount -= amount;
          }
        }
      }
    };

    const processJournalLike = async () => {
      for (const model of journalModels) {
        const query = {
          companyCode,
          "entries.ledger": ledgerId ? ledgerId : { $in: ledgerIds },
          $expr: buildDateExpr(),
        };

        const records = await model.find(query).lean();
        for (const record of records) {
          for (const entry of record.entries || []) {
            const id = entry.ledger?.toString();
            if (!ledgerMap[id]) continue;

            ledgerMap[id].closingAmount += Number(entry.debit || 0);
            ledgerMap[id].closingAmount -= Number(entry.credit || 0);
          }
        }
      }
    };

    await Promise.all([processSalesPurchase(), processJournalLike()]);

    let finalLedgers = Object.values(ledgerMap).map((l) => {
      const { closingAmount } = l;
      return {
        ...l,
        closingDebit: closingAmount > 0 ? closingAmount : 0,
        closingCredit: closingAmount < 0 ? Math.abs(closingAmount) : 0,
      };
    });

    // Filters
    if (entries === "Debit")
      finalLedgers = finalLedgers.filter((l) => l.closingDebit > 0);
    if (entries === "Credit")
      finalLedgers = finalLedgers.filter((l) => l.closingCredit > 0);
    if (includeZeroBalance !== "true")
      finalLedgers = finalLedgers.filter(
        (l) => l.closingDebit !== 0 || l.closingCredit !== 0
      );
    if (negativeBalance === "true")
      finalLedgers = finalLedgers.filter((l) => l.closingCredit > 0);

    // Return sub group only (no child groups)
    if (!isParentGroup) {
      return res.status(200).json({
        message: "Ledger Group Summary fetched successfully",
        data: finalLedgers.map((l) => ({
          id: l.id,
          name: l.name,
          print: l.printname,
          phone: l.mobile,
          group: "sub",
          openingDebit: l.openingDebit,
          openingCredit: l.openingCredit,
          closingDebit: l.closingDebit,
          closingCredit: l.closingCredit,
          ledgers: [],
        })),
      });
    }

    // Parent group — aggregate children
    const ledgerGroups = await LedgerGroup.find({
      _id: { $in: allGroupIds },
    }).lean();
    const groupNameMap = Object.fromEntries(
      ledgerGroups.map((g) => [g._id.toString(), g.name])
    );

    const grouped = {};
    for (const l of finalLedgers) {
      const groupId = l.groupId;
      if (!grouped[groupId]) {
        grouped[groupId] = {
          id: groupId,
          name: groupNameMap[groupId] || "",
          group: "main",
          openingDebit: 0,
          openingCredit: 0,
          closingDebit: 0,
          closingCredit: 0,
          ledgers: [],
        };
      }

      grouped[groupId].ledgers.push({
        id: l.id,
        name: l.name,
        print: l.printname,
        phone: l.mobile,
        group: "sub",
        openingDebit: l.openingDebit,
        openingCredit: l.openingCredit,
        closingDebit: l.closingDebit,
        closingCredit: l.closingCredit,
      });

      grouped[groupId].openingDebit += l.openingDebit;
      grouped[groupId].openingCredit += l.openingCredit;
      grouped[groupId].closingDebit += l.closingDebit;
      grouped[groupId].closingCredit += l.closingCredit;
    }

    res.status(200).json({
      message: "Ledger Group Summary fetched successfully",
      data: Object.values(grouped),
    });
  } catch (error) {
    console.error("Error fetching ledger group summary:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

const allVouchers = [
  { model: SalesEntry, modelName: "SalesEntry" },
  { model: SalesReturn, modelName: "SalesReturn" },
  { model: Purchase, modelName: "Purchase" },
  { model: RetailPurchase, modelName: "RetailPurchase" },
  { model: PurchaseReturn, modelName: "PurchaseReturn" },
  { model: Receipt, modelName: "Receipt" },
  { model: Payment, modelName: "Payment" },
  { model: Journal, modelName: "Journal" },
  { model: GstExpense, modelName: "GstExpense" },
  { model: CreditNoteWo, modelName: "CreditNoteWo" },
  { model: DebitNoteWo, modelName: "DebitNoteWo" },
];
const voucherTypeMap = {
  SalesEntry: "BS",
  SalesReturn: "SR",
  Purchase: "TP",
  RetailPurchase: "RP",
  PurchaseReturn: "PR",
  Receipt: "RCPT",
  Payment: "PYMT",
  Journal: "Journal",
  GstExpense: "GST Expense",
  CreditNoteWo: "Credit Note w/o Stock",
  DebitNoteWo: "Debit Note w/o Stock",
};

const getLedgerOutstandingBills = async (req, res) => {
  try {
    const { companyCode } = req.params;
    const {
      ledgerId,
      startDate,
      endDate,
      billType = "All",
      showDetails = "false",
      isShowingOnAccount = "false",
      billrefe = "true",
    } = req.query;

    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedEndDate = endDate ? new Date(endDate) : null;

    const applyDateFilter = (query) => {
      if (parsedStartDate && parsedEndDate) {
        query.$expr = {
          $and: [
            {
              $gte: [
                {
                  $dateFromString: {
                    dateString: "$date",
                    format: "%d/%m/%Y",
                  },
                },
                parsedStartDate,
              ],
            },
            {
              $lte: [
                {
                  $dateFromString: {
                    dateString: "$date",
                    format: "%d/%m/%Y",
                  },
                },
                new Date(parsedEndDate.getTime() + 86400000),
              ],
            },
          ],
        };
      }
      return query;
    };

    let pendingBills = [];

    // Fetch bills if billrefe is true
    if (billrefe === "true") {
      if (ledgerId) {
        const ledger = await Ledger.findById(ledgerId)
          .populate("ledgerGroup")
          .exec();
        if (!ledger)
          return res.status(404).json({ message: "Ledger not found." });

        const ledgerGroupName = ledger.ledgerGroup?.name;
        if (!ledgerGroupName)
          return res
            .status(404)
            .json({ message: "Ledger group not found or invalid." });

        let query = { ledger: ledgerId, companyCode };
        query = applyDateFilter(query);

        if (ledgerGroupName === "VENDOR") {
          pendingBills = await PurchaseBillModel.find(query);
        } else if (ledgerGroupName === "Customers") {
          pendingBills = await SalesBillModel.find(query);
        } else {
          return res
            .status(400)
            .json({ message: "Invalid ledger group name." });
        }
      } else {
        let baseQuery = { companyCode };
        baseQuery = applyDateFilter(baseQuery);

        const purchaseBills = await PurchaseBillModel.find(baseQuery);
        const salesBills = await SalesBillModel.find(baseQuery);

        pendingBills = [...purchaseBills, ...salesBills];
      }
    }

    // Filter bills by type
    let filteredBills = pendingBills;
    if (billType === "Paid") {
      filteredBills = pendingBills.filter(
        (bill) => Number(bill.dueAmount) === 0
      );
    } else if (billType === "Pending") {
      filteredBills = pendingBills.filter((bill) => Number(bill.dueAmount) > 0);
    }

    // Add On Account entries if needed
    if (isShowingOnAccount === "true") {
      const transformedOnAccountEntries = [];

      for (const { model, modelName } of allVouchers) {
        let onAccountQuery = {
          companyCode,
          billwise: {
            $elemMatch: {
              billType: "On Account",
            },
          },
        };

        if (ledgerId) {
          onAccountQuery.$or = [{ ledger: ledgerId }, { party: ledgerId }];
        }

        onAccountQuery = applyDateFilter(onAccountQuery);

        const entries = await model.find(onAccountQuery);
        const voucherType = voucherTypeMap[modelName] || modelName;

        for (const entry of entries) {
          transformedOnAccountEntries.push({
            _id: entry._id,
            ref: entry._id,
            date: entry.date,
            companyCode: entry.companyCode,
            name: modelName,
            type: voucherType,
            ledger: entry.ledger || entry.party || "",
            totalAmount: "0",
            dueAmount: "0",
            dueDate: entry.date,
          });
        }
      }

      if (billrefe === "true") {
        filteredBills = [...filteredBills, ...transformedOnAccountEntries];
      } else {
        filteredBills = transformedOnAccountEntries;
      }
    } else if (billrefe === "false") {
      filteredBills = [];
    }

    // Attach history if showDetails is true
    if (showDetails === "true") {
      await Promise.all(
        filteredBills.map(async (bill) => {
          if (!bill) return;
          const target = bill._doc || bill;
          target.history = [];

          const voucherPromises = allVouchers.map((voucher) =>
            voucher.model.find({
              billwise: {
                $elemMatch: {
                  Bill: bill._id,
                },
              },
            })
          );

          const entriesResults = await Promise.all(voucherPromises);

          entriesResults.forEach((entries, index) => {
            const { modelName } = allVouchers[index];
            const voucherType = voucherTypeMap[modelName] || modelName;

            entries.forEach((entry) => {
              const billwiseEntry = entry.billwise.find(
                (bw) => String(bw.Bill) === String(bill._id)
              );

              const amount = billwiseEntry ? billwiseEntry.amount : 0;
              target.history.push({
                voucherType,
                voucherName: modelName,
                date: entry.date,
                bill: entry.dcNo || entry.billNumber || "",
                amount,
                ref: entry._id,
                voucherNo: entry.no || "",
                narration: entry.narration || entry.remarks || "",
              });
            });
          });
        })
      );
    }

    res.status(200).json({
      message: "Pending bills fetched successfully.",
      data: filteredBills,
    });
  } catch (error) {
    console.error("Error fetching pending bills:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

const getLedgerStatementTFormat = async (req, res) => {
  const { ledgerId, companyCode } = req.params;
  const { startDate, endDate } = req.query;

  if (!ledgerId || !companyCode) {
    return res
      .status(400)
      .json({ message: "Ledger ID and Company Code are required" });
  }

  const parsedStartDate = startDate ? new Date(startDate) : null;
  const parsedEndDate = endDate ? new Date(endDate) : null;

  const applyDateFilter = (query) => {
    if (parsedStartDate && parsedEndDate) {
      query.$expr = {
        $and: [
          {
            $gte: [
              {
                $dateFromString: {
                  dateString: "$date",
                  format: "%d/%m/%Y",
                },
              },
              parsedStartDate,
            ],
          },
          {
            $lte: [
              {
                $dateFromString: {
                  dateString: "$date",
                  format: "%d/%m/%Y",
                },
              },
              new Date(parsedEndDate.getTime() + 86400000),
            ],
          },
        ],
      };
    }
    return query;
  };

  const dateWiseStatement = {};

  const collections = [
    {
      model: SalesEntry,
      field: "party",
      type: "Sales A/C",
      voucherType: "TI",
      alwaysDr: true,
    },
    {
      model: SalesReturn,
      field: "ledger",
      type: "Sales Return",
      voucherType: "SR",
      alwaysCr: true,
    },
    {
      model: Purchase,
      field: "ledger",
      type: "Tax Purchase",
      voucherType: "TP",
      alwaysCr: true,
    },
    {
      model: RetailPurchase,
      field: "ledger",
      type: "Retail Purchase",
      voucherType: "RP",
      alwaysCr: true,
    },
    {
      model: PurchaseReturn,
      field: "ledger",
      type: "Purchase Return",
      voucherType: "PR",
      alwaysDr: true,
    },
    {
      model: Payment,
      field: "entries.ledger",
      type: "Payment",
      voucherType: "PYM",
    },
    {
      model: Receipt,
      field: "entries.ledger",
      type: "Receipt",
      voucherType: "RCPT",
    },
    {
      model: Journal,
      field: "entries.ledger",
      type: "Journal",
      voucherType: "JRN",
    },
    {
      model: GstExpense,
      field: "entries.ledger",
      type: "GST Expense",
      voucherType: "GEXP",
    },
    {
      model: CreditNoteWo,
      field: "entries.ledger",
      type: "Credit Note wo Stock",
      voucherType: "CNAV",
    },
    {
      model: DebitNoteWo,
      field: "entries.ledger",
      type: "Debit Note wo Stock",
      voucherType: "DNAV",
    },
  ];

  try {
    const promises = collections.map(({ model, field }) => {
      query = { companyCode };
      if (field.startsWith("entries.")) {
        query["entries.ledger"] = ledgerId;
      } else {
        query[field] = ledgerId;
      }
      query = applyDateFilter(query);
      return model.find(query).lean();
    });

    const results = await Promise.all(promises);

    results.forEach((docs, index) => {
      const { type, voucherType, field, alwaysDr, alwaysCr } =
        collections[index];

      docs.forEach((doc) => {
        const dateKey = doc.date || "Invalid";
        if (doc.type && doc.type.toLowerCase() === "cash") {
          return;
        }

        const entryBase = {
          id: doc._id,
          date: doc.date,
          type,
          voucherType,
          narration: doc.remark || doc.remarks || doc.narration || "",
          no: doc.no || "",
        };

        let pushed = false;

        if (alwaysDr || alwaysCr) {
          const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);
          const target = alwaysDr ? "Dr" : "Cr";
          if (!dateWiseStatement[dateKey]) {
            dateWiseStatement[dateKey] = {
              Dr: [],
              Cr: [],
              totalDebit: 0,
              totalCredit: 0,
            };
          }
          dateWiseStatement[dateKey][target].push({ ...entryBase, amount });
          if (target === "Dr") {
            dateWiseStatement[dateKey].totalDebit += amount;
          } else {
            dateWiseStatement[dateKey].totalCredit += amount;
          }
          pushed = true;
        } else if (field.startsWith("entries.")) {
          const matchedEntry = doc.entries.find(
            (e) => String(e.ledger) === String(ledgerId)
          );
          const otherLedger = doc.entries.find(
            (e) => String(e.ledger) !== String(ledgerId)
          );
          if (matchedEntry) {
            const { account, debit = 0, credit = 0 } = matchedEntry;
            const amount = parseFloat(debit || credit);
            const entry = {
              ...entryBase,
              amount,
              ledgerId: otherLedger?.ledger || null,
            };

            if (!dateWiseStatement[dateKey]) {
              dateWiseStatement[dateKey] = {
                Dr: [],
                Cr: [],
                totalDebit: 0,
                totalCredit: 0,
              };
            }

            if (account === "Dr") {
              dateWiseStatement[dateKey].Dr.push(entry);
              dateWiseStatement[dateKey].totalDebit += amount;
              pushed = true;
            } else if (account === "Cr") {
              dateWiseStatement[dateKey].Cr.push(entry);
              dateWiseStatement[dateKey].totalCredit += amount;
              pushed = true;
            }
          }
        }

        if (!pushed) {
          const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);
          if (!dateWiseStatement[dateKey]) {
            dateWiseStatement[dateKey] = {
              Dr: [],
              Cr: [],
              totalDebit: 0,
              totalCredit: 0,
            };
          }
          if (amount > 0) {
            dateWiseStatement[dateKey].Cr.push({ ...entryBase, amount });
            dateWiseStatement[dateKey].totalCredit += amount;
          } else {
            dateWiseStatement[dateKey].Dr.push({ ...entryBase, amount });
            dateWiseStatement[dateKey].totalDebit += amount;
          }
        }
      });
    });

    for (const key of Object.keys(dateWiseStatement)) {
      const { Dr, Cr } = dateWiseStatement[key];
      if (!Dr.length && !Cr.length) {
        delete dateWiseStatement[key];
      }
    }

    const sortedStatement = Object.fromEntries(
      Object.entries(dateWiseStatement).sort((a, b) => {
        const dateA = moment(a[0], "DD/MM/YYYY");
        const dateB = moment(b[0], "DD/MM/YYYY");
        return dateA - dateB;
      })
    );

    return res.status(200).json({
      message: "T-format ledger statement generated",
      data: sortedStatement,
    });
  } catch (err) {
    console.error("Error in T-format statement:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getLedgerGroupVouchers = async (req, res) => {
  const { ledgerGroupId, companyCode } = req.params;
  const { startDate, endDate, voucherType } = req.query;

  if (!ledgerGroupId || !companyCode) {
    return res
      .status(400)
      .json({ message: "Ledger Group ID and Company Code are required" });
  }

  const parsedStartDate = startDate ? new Date(startDate) : null;
  const parsedEndDate = endDate ? new Date(endDate) : null;

  const applyDateFilter = (query) => {
    if (parsedStartDate && parsedEndDate) {
      query.$expr = {
        $and: [
          {
            $gte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              parsedStartDate,
            ],
          },
          {
            $lte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              new Date(parsedEndDate.getTime() + 86400000),
            ],
          },
        ],
      };
    }
    return query;
  };

  const collections = [
    {
      model: SalesEntry,
      field: "party",
      type: "Tax Invoice",
      voucherType: "TI",
      alwaysDr: true,
    },
    {
      model: SalesReturn,
      field: "ledger",
      type: "Sales Return",
      voucherType: "SR",
      alwaysCr: true,
    },
    {
      model: Purchase,
      field: "ledger",
      type: "Tax Purchase",
      voucherType: "TP",
      alwaysCr: true,
    },
    {
      model: RetailPurchase,
      field: "ledger",
      type: "Retail Purchase",
      voucherType: "RP",
      alwaysCr: true,
    },
    {
      model: PurchaseReturn,
      field: "ledger",
      type: "Purchase Return",
      voucherType: "PR",
      alwaysDr: true,
    },
    {
      model: Payment,
      field: "entries.ledger",
      type: "Payment",
      voucherType: "PYM",
    },
    {
      model: Receipt,
      field: "entries.ledger",
      type: "Receipt",
      voucherType: "RCPT",
    },
    {
      model: Journal,
      field: "entries.ledger",
      type: "Journal",
      voucherType: "JRN",
    },
    {
      model: Contra,
      field: "entries.ledger",
      type: "Contra",
      voucherType: "CNT",
    },
    {
      model: GstExpense,
      field: "entries.ledger",
      type: "GST Expense",
      voucherType: "GEXP",
    },
    {
      model: CreditNoteWo,
      field: "entries.ledger",
      type: "Credit Note wo Stock",
      voucherType: "CNAV",
    },
    {
      model: DebitNoteWo,
      field: "entries.ledger",
      type: "Debit Note wo Stock",
      voucherType: "DNAV",
    },
  ];

  try {
    // Step 1: Fetch ledger IDs from group
    const ledgers = await Ledger.find({ ledgerGroup: ledgerGroupId }).lean();
    const ledgerIds = ledgers.map((l) => l._id.toString());
    const voucherTypesFilter = voucherType
      ? Array.isArray(voucherType)
        ? voucherType
        : [voucherType]
      : null;

    const filteredCollections = voucherTypesFilter
      ? collections.filter((col) => voucherTypesFilter.includes(col.type))
      : collections;
    // Step 2: Query each collection
    const allPromises = filteredCollections.map(async (col) => {
      let query = { companyCode };
      const fieldParts = col.field.split(".");
      const isNested = fieldParts.length > 1;

      if (isNested) {
        query[fieldParts[0]] = {
          $elemMatch: { [fieldParts[1]]: { $in: ledgerIds } },
        };
      } else {
        query[col.field] = { $in: ledgerIds };
      }

      applyDateFilter(query);
      const results = await col.model.find(query).lean();

      return results.flatMap((doc) => {
        const baseData = {
          id: doc._id,
          date: doc.date,
          voucherType: col.voucherType,
          voucherName: col.type,

          billNumber: doc.billNumber || doc.dcNo || "",
          no: doc.no || "",
          narration: (doc.narration || doc.remark || doc.remarks || "")
            .toString()
            .trim(),
        };

        if (isNested) {
          // Nested entries handling
          return (doc.entries || [])
            .filter((entry) => ledgerIds.includes(entry.ledger?.toString()))
            .map((entry) => {
              const accountType = entry.account || ""; // "Dr" or "Cr"
              const amount = parseFloat(
                entry.debit || entry.credit || entry.amount || 0
              );

              const matchedLedgerId = entry.ledger?.toString();
              const otherLedger =
                (doc.entries || [])
                  .map((e) => e.ledger?.toString())
                  .filter((id) => id && id !== matchedLedgerId)[0] || null;

              return {
                ...baseData,
                ledger: entry.ledger,
                otherLedger: otherLedger,
                debit: accountType === "Dr" ? amount : 0,
                credit: accountType === "Cr" ? amount : 0,
              };
            });
        } else {
          // Non-nested handling (alwaysDr/alwaysCr cases)
          const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);

          return [
            {
              ...baseData,
              ledger: doc[col.field],
              debit: col.alwaysDr ? amount : 0,
              credit: col.alwaysCr ? amount : 0,
            },
          ];
        }
      });
    });

    const resultArrays = await Promise.all(allPromises);
    const flatResult = resultArrays.flat();

    // Sort by date (DD/MM/YYYY format)

    flatResult.sort((a, b) => {
      const [dayA, monthA, yearA] = a.date.split("/").map(Number);
      const [dayB, monthB, yearB] = b.date.split("/").map(Number);

      const dateA = new Date(yearA, monthA - 1, dayA);
      const dateB = new Date(yearB, monthB - 1, dayB);

      return dateA - dateB;
    });

    res.status(200).json({
      message: "Ledger group vouchers fetched successfully",
      data: flatResult,
    });
  } catch (err) {
    console.error("Error fetching ledger group vouchers:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAgeWiseBillReport = async (req, res) => {
  try {
    const { billType, companyCode } = req.params;
    const { day1, day2, day3, day4, day5, day6, day7, startDate, endDate } =
      req.query;

    if (
      !billType ||
      !companyCode ||
      !day1 ||
      !day2 ||
      !day3 ||
      !day4 ||
      !day5 ||
      !day6 ||
      !day7
    ) {
      return res.status(400).json({ message: "Missing required parameters" });
    }

    const Model = billType === "1" ? SalesBillModel : PurchaseBillModel;

    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedEndDate = endDate ? new Date(endDate) : null;

    const query = { companyCode };

    if (parsedStartDate && parsedEndDate) {
      query.$expr = {
        $and: [
          {
            $gte: [
              {
                $dateFromString: {
                  dateString: "$date",
                  format: "%d/%m/%Y",
                },
              },
              parsedStartDate,
            ],
          },
          {
            $lte: [
              {
                $dateFromString: {
                  dateString: "$date",
                  format: "%d/%m/%Y",
                },
              },
              new Date(parsedEndDate.getTime() + 86400000),
            ],
          },
        ],
      };
    }

    const bills = await Model.find(query);

    const today = moment().startOf("day");

    const ledgerMap = {};

    for (const bill of bills) {
      const billDate = moment(bill.date, "DD/MM/YYYY").startOf("day");
      const diffDays = today.diff(billDate, "days");

      const dueAmount = parseFloat(bill.dueAmount || 0);
      const totalAmount = parseFloat(bill.totalAmount || 0);
      const ledgerId = bill.ledger?.toString();

      if (!ledgerId || dueAmount <= 0) continue;

      if (!ledgerMap[ledgerId]) {
        ledgerMap[ledgerId] = {
          ledgerId,
          balance: 0,
          category1: 0,
          category2: 0,
          category3: 0,
          category4: 0,
        };
      }

      ledgerMap[ledgerId].balance += totalAmount;

      if (diffDays >= parseInt(day1) && diffDays <= parseInt(day2)) {
        ledgerMap[ledgerId].category1 += dueAmount;
      } else if (diffDays >= parseInt(day3) && diffDays <= parseInt(day4)) {
        ledgerMap[ledgerId].category2 += dueAmount;
      } else if (diffDays >= parseInt(day5) && diffDays <= parseInt(day6)) {
        ledgerMap[ledgerId].category3 += dueAmount;
      } else if (diffDays >= parseInt(day7)) {
        ledgerMap[ledgerId].category4 += dueAmount;
      }
    }

    const results = Object.values(ledgerMap);

    return res.status(200).json({ data: results });
  } catch (error) {
    console.error("Error in getAgeWiseBillReport:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

const getVoucherWiseBillReport = async (req, res) => {
  try {
    const { companyCode } = req.params;
    const { startDate, endDate, ledgerGroupId } = req.query;

    if (!companyCode) {
      return res.status(400).json({ message: "Missing companyCode" });
    }

    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedEndDate = endDate ? new Date(endDate) : null;

    const buildQuery = () => {
      const query = { companyCode };
      if (parsedStartDate && parsedEndDate) {
        query.$expr = {
          $and: [
            {
              $gte: [
                {
                  $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
                },
                parsedStartDate,
              ],
            },
            {
              $lte: [
                {
                  $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
                },
                new Date(parsedEndDate.getTime() + 86400000),
              ],
            },
          ],
        };
      }
      return query;
    };

    const [salesBills, purchaseBills] = await Promise.all([
      SalesBillModel.find(buildQuery()),
      PurchaseBillModel.find(buildQuery()),
    ]);

    const ledgerMap = {};

    const processBills = (bills, billType) => {
      for (const bill of bills) {
        const ledgerId = bill.ledger?.toString();
        const typeKey = bill.type;
        const dueAmount = parseFloat(bill.dueAmount || 0);
        const totalAmount = parseFloat(bill.totalAmount || 0);

        if (!ledgerId || dueAmount <= 0) continue;

        if (!ledgerMap[ledgerId]) {
          ledgerMap[ledgerId] = {
            ledgerId,
            balance: 0,
            BS: 0,
            SR: 0,
            TP: 0,
            RP: 0,
            PR: 0,
            RCPT: 0,
            PYMT: 0,
            JRN: 0,
            CNAV: 0,
            DNAV: 0,
            GEXP: 0,
            billType,
          };
        }

        let mappedKey = typeKey;
        if (typeKey === "Credit Note w/o Stock") mappedKey = "CNAV";
        else if (typeKey === "Debit Note w/o Stock") mappedKey = "DNAV";
        else if (typeKey === "GST Expense") mappedKey = "GEXP";
        else if (typeKey === "Journal") mappedKey = "JRN";

        if (ledgerMap[ledgerId][mappedKey] !== undefined) {
          ledgerMap[ledgerId][mappedKey] += dueAmount;
        }

        ledgerMap[ledgerId].balance += totalAmount;
      }
    };
    processBills(salesBills, 1);
    processBills(purchaseBills, 2);
    let finalData = Object.values(ledgerMap);
    if (ledgerGroupId) {
      const ledgers = await Ledger.find({
        ledgerGroup: ledgerGroupId,
      }).select("_id");

      const validLedgerIds = new Set(ledgers.map((l) => l._id.toString()));

      finalData = finalData.filter((entry) =>
        validLedgerIds.has(entry.ledgerId)
      );
    }

    return res.status(200).json({ data: finalData });
  } catch (error) {
    console.error("Error in getVoucherWiseBillReport:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

const getDayBookData = async (req, res) => {
  const { startDate, endDate, voucherType, companyCode } = req.query;

  const parsedStartDate = startDate ? new Date(startDate) : null;
  const parsedEndDate = endDate ? new Date(endDate) : null;

  const applyDateFilter = (query) => {
    if (parsedStartDate && parsedEndDate) {
      query.$expr = {
        $and: [
          {
            $gte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              parsedStartDate,
            ],
          },
          {
            $lte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              new Date(parsedEndDate.getTime() + 86400000),
            ],
          },
        ],
      };
    }
    return query;
  };

  const collections = [
    {
      model: SalesEntry,
      field: "party",
      type: "Tax Invoice",
      voucherType: "TI",
      alwaysDr: true,
    },
    {
      model: SalesReturn,
      field: "ledger",
      type: "Sales Return",
      voucherType: "SR",
      alwaysCr: true,
    },
    {
      model: Purchase,
      field: "ledger",
      type: "Tax Purchase",
      voucherType: "TP",
      alwaysCr: true,
    },
    {
      model: RetailPurchase,
      field: "ledger",
      type: "Retail Purchase",
      voucherType: "RP",
      alwaysCr: true,
    },
    {
      model: PurchaseReturn,
      field: "ledger",
      type: "Purchase Return",
      voucherType: "PR",
      alwaysDr: true,
    },
    {
      model: Payment,
      field: "entries.ledger",
      type: "Payment",
      voucherType: "PYM",
    },
    {
      model: Receipt,
      field: "entries.ledger",
      type: "Receipt",
      voucherType: "RCPT",
    },
    {
      model: Journal,
      field: "entries.ledger",
      type: "Journal",
      voucherType: "JRN",
    },
    {
      model: Contra,
      field: "entries.ledger",
      type: "Contra",
      voucherType: "CNT",
    },
    {
      model: GstExpense,
      field: "entries.ledger",
      type: "GST Expense",
      voucherType: "GEXP",
    },
    {
      model: CreditNoteWo,
      field: "entries.ledger",
      type: "Credit Note w/o Stock",
      voucherType: "CNAV",
    },
    {
      model: DebitNoteWo,
      field: "entries.ledger",
      type: "Debit Note w/o Stock",
      voucherType: "DNAV",
    },
  ];

  try {
    const filteredCollections =
      !voucherType || voucherType.includes("All")
        ? collections
        : collections.filter((col) => voucherType.includes(col.type));

    const resultArrays = await Promise.all(
      filteredCollections.map(async (col) => {
        let query = { companyCode };
        applyDateFilter(query);

        const results = await col.model.find(query).lean();

        return results.flatMap((doc) => {
          const baseData = {
            id: doc._id,
            date: doc.date,
            voucherType: col.voucherType,
            voucherName: col.type,
            no: doc.no || "",
            billNumber: doc.billNumber || doc.dcNo || "",
            narration: (doc.narration || doc.remark || doc.remarks || "")
              .toString()
              .trim(),
            stock: ["TI", "TP", "PR", "RP", "SR"].includes(col.voucherType)
              ? doc.entries || []
              : [],
          };

          if (col.field.includes(".")) {
            const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);
            const entries = doc.entries || [];

            const entry1 = entries[0] || {};
            const entry2 = entries[1] || {};

            const debit =
              (entry1.account === "Dr"
                ? parseFloat(entry1.debit || entry1.amount || 0)
                : 0) +
              (entry2.account === "Dr"
                ? parseFloat(entry2.debit || entry2.amount || 0)
                : 0);

            const credit =
              (entry1.account === "Cr"
                ? parseFloat(entry1.credit || entry1.amount || 0)
                : 0) +
              (entry2.account === "Cr"
                ? parseFloat(entry2.credit || entry2.amount || 0)
                : 0);

            return [
              {
                ...baseData,
                ledger1: entry1.ledger || "",
                ledger2: entry2.ledger || "",
                debit1: entry1.account === "Dr" ? debit.toFixed(2) : "",
                debit2: entry2.account === "Dr" ? debit.toFixed(2) : "",
                credit1: entry1.account === "Cr" ? credit.toFixed(2) : "",
                credit2: entry2.account === "Cr" ? credit.toFixed(2) : "",
                totalAmount: amount,
              },
            ];
          } else {
            // Handle flat structure
            const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);
            const output = {
              ...baseData,
              ledger1: doc[col.field] || "",
              ledger2: "",
              debit1: "", // For "TI", "TP", "PR", "RP", "SR" vouchers, no debit by default
              credit1: col.alwaysCr ? amount.toFixed(2) : "",
              debit2: "", // No debit2 by default
              credit2: "",
              totalAmount: amount,
            };

            // Apply the alwaysDr or alwaysCr logic for flat structure
            if (col.alwaysDr || col.alwaysCr) {
              if (col.alwaysDr) {
                output.debit1 = amount.toFixed(2);
                output.credit2 = amount.toFixed(2);
              } else if (col.alwaysCr) {
                output.credit1 = amount.toFixed(2);
                output.debit2 = amount.toFixed(2);
              }
            }

            return [output];
          }
        });
      })
    );

    const flatResult = resultArrays.flat();

    flatResult.sort((a, b) => {
      const [d1, m1, y1] = a.date.split("/").map(Number);
      const [d2, m2, y2] = b.date.split("/").map(Number);
      return new Date(y1, m1 - 1, d1) - new Date(y2, m2 - 1, d2);
    });

    res.status(200).json({
      message: "Day Book Data fetch Successfully",
      data: flatResult,
    });
  } catch (err) {
    console.error("Error fetching ledger group vouchers:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// const getMonthlyLedgerSummary = async (req, res) => {
//   const { companyCode, ledgerGroupId } = req.params;
//   const { month, year } = req.query;

//   if (!companyCode || !ledgerGroupId || !month || !year) {
//     return res.status(400).json({ message: "Missing required fields" });
//   }

//   const startDate = new Date(`${year}-${month}-01`);
//   const endDate = new Date(year, month, 0);

//   const collections = [
//     { model: SalesEntry, field: "party", type: "minus" },
//     { model: PurchaseReturn, field: "ledger", type: "minus" },
//     { model: SalesReturn, field: "ledger", type: "plus" },
//     { model: Purchase, field: "ledger", type: "plus" },
//     { model: RetailPurchase, field: "ledger", type: "plus" },
//     { model: Payment, field: "entries.ledger", type: "entry" },
//     { model: Receipt, field: "entries.ledger", type: "entry" },
//     { model: Journal, field: "entries.ledger", type: "entry" },
//     { model: Contra, field: "entries.ledger", type: "entry" },
//     { model: GstExpense, field: "entries.ledger", type: "entry" },
//     { model: CreditNoteWo, field: "entries.ledger", type: "entry" },
//     { model: DebitNoteWo, field: "entries.ledger", type: "entry" },
//   ];

//   try {
//     const ledgers = await Ledger.find({ ledgerGroup: ledgerGroupId }).lean();
//     const ledgerIds = ledgers.map((l) => l._id.toString());
//     const partyMap = {};

//     const allResults = await Promise.all(
//       collections.map(async (col) => {
//         let query = { companyCode };
//         const fieldParts = col.field.split(".");
//         const isNested = fieldParts.length > 1;

//         if (isNested) {
//           query[fieldParts[0]] = {
//             $elemMatch: { [fieldParts[1]]: { $in: ledgerIds } },
//           };
//         } else {
//           query[col.field] = { $in: ledgerIds };
//         }

//         query.$expr = {
//           $and: [
//             {
//               $gte: [
//                 {
//                   $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
//                 },
//                 startDate,
//               ],
//             },
//             {
//               $lte: [
//                 {
//                   $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
//                 },
//                 new Date(endDate.getTime() + 86400000),
//               ],
//             },
//           ],
//         };

//         const docs = await col.model.find(query).lean();

//         return docs.flatMap((doc) => {
//           const [dd] = doc.date.split("/").map(Number);
//           const day = dd.toString();

//           if (col.type === "entry" && doc.entries?.length > 0) {
//             return doc.entries
//               .filter((e) => ledgerIds.includes(e.ledger?.toString()))
//               .map((e) => {
//                 const amount = parseFloat(e.debit || e.credit || e.amount || 0);
//                 const partyId = e.ledger?.toString();
//                 const sign = e.account === "Dr" ? -1 : 1;
//                 return {
//                   partyId,
//                   day,
//                   amount: amount * sign,
//                 };
//               });
//           } else {
//             const partyId = doc[col.field]?.toString();
//             const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);
//             let sign = 0;

//             if (col.type === "minus") sign = -1;
//             else if (col.type === "plus") sign = 1;

//             return [
//               {
//                 partyId,
//                 day,
//                 amount: amount * sign,
//               },
//             ];
//           }
//         });
//       })
//     );

//     const allFlat = allResults.flat();

//     for (const entry of allFlat) {
//       const { partyId, day, amount } = entry;
//       if (!partyId || isNaN(amount)) continue;

//       if (!partyMap[partyId]) {
//         partyMap[partyId] = { party: partyId, days: {} };
//       }

//       if (!partyMap[partyId].days[day]) {
//         partyMap[partyId].days[day] = 0;
//       }

//       partyMap[partyId].days[day] += amount;
//     }

//     const totalDaysInMonth = 31;

//     const result = Object.values(partyMap).map((partyEntry) => {
//       const filledDays = {};

//       for (let day = 1; day <= totalDaysInMonth; day++) {
//         const dayStr = day.toString();
//         filledDays[dayStr] =
//           partyEntry.days[dayStr] !== undefined
//             ? partyEntry.days[dayStr].toString()
//             : "";
//       }

//       return {
//         party: partyEntry.party,
//         days: filledDays,
//       };
//     });

//     res.status(200).json({
//       message: "Monthly ledger summary generated successfully",
//       data: result,
//     });
//   } catch (error) {
//     console.error("Error in getMonthlyLedgerSummary:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };

const getMonthlyLedgerSummary = async (req, res) => {
  const { companyCode, ledgerGroupId } = req.params;
  const { month, year } = req.query;

  if (!companyCode || !ledgerGroupId || !month || !year) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const selectedMonth = parseInt(month);
  const selectedYear = parseInt(year);
  const startDate = new Date(`${year}-${month}-01`);
  const endDate = new Date(selectedYear, selectedMonth, 0);
  const openingEndDate = new Date(selectedYear, selectedMonth - 1, 0);

  const collections = [
    { model: SalesEntry, field: "party", type: "minus" },
    { model: PurchaseReturn, field: "ledger", type: "minus" },
    { model: SalesReturn, field: "ledger", type: "plus" },
    { model: Purchase, field: "ledger", type: "plus" },
    { model: RetailPurchase, field: "ledger", type: "plus" },
    { model: Payment, field: "entries.ledger", type: "entry" },
    { model: Receipt, field: "entries.ledger", type: "entry" },
    { model: Journal, field: "entries.ledger", type: "entry" },
    { model: Contra, field: "entries.ledger", type: "entry" },
    { model: GstExpense, field: "entries.ledger", type: "entry" },
    { model: CreditNoteWo, field: "entries.ledger", type: "entry" },
    { model: DebitNoteWo, field: "entries.ledger", type: "entry" },
  ];

  try {
    const ledgers = await Ledger.find({ ledgerGroup: ledgerGroupId }).lean();
    const ledgerIds = ledgers.map((l) => l._id.toString());
    const partyMap = {};

    const processEntries = async (col, forOpening = false) => {
      let query = { companyCode };
      const fieldParts = col.field.split(".");
      const isNested = fieldParts.length > 1;

      if (isNested) {
        query[fieldParts[0]] = {
          $elemMatch: { [fieldParts[1]]: { $in: ledgerIds } },
        };
      } else {
        query[col.field] = { $in: ledgerIds };
      }

      query.$expr = {
        $and: [
          {
            $lte: [
              {
                $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
              },
              forOpening
                ? new Date(openingEndDate.getTime() + 86400000)
                : new Date(endDate.getTime() + 86400000),
            ],
          },
        ],
      };

      if (!forOpening) {
        query.$expr.$and.unshift({
          $gte: [
            {
              $dateFromString: { dateString: "$date", format: "%d/%m/%Y" },
            },
            startDate,
          ],
        });
      }

      const docs = await col.model.find(query).lean();

      return docs.flatMap((doc) => {
        const [dd] = doc.date.split("/").map(Number);
        const day = dd.toString();

        if (col.type === "entry" && doc.entries?.length > 0) {
          return doc.entries
            .filter((e) => ledgerIds.includes(e.ledger?.toString()))
            .map((e) => {
              const amount = parseFloat(e.debit || e.credit || e.amount || 0);
              const partyId = e.ledger?.toString();
              const sign = e.account === "Dr" ? -1 : 1;
              return {
                partyId,
                day,
                amount: amount * sign,
              };
            });
        } else {
          const partyId = doc[col.field]?.toString();
          const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);
          let sign = 0;

          if (col.type === "minus") sign = -1;
          else if (col.type === "plus") sign = 1;

          return [
            {
              partyId,
              day,
              amount: amount * sign,
            },
          ];
        }
      });
    };

    // Get current month entries
    const allResults = await Promise.all(
      collections.map((col) => processEntries(col, false))
    );

    const allFlat = allResults.flat();

    for (const entry of allFlat) {
      const { partyId, day, amount } = entry;
      if (!partyId || isNaN(amount)) continue;

      if (!partyMap[partyId]) {
        partyMap[partyId] = {
          party: partyId,
          days: {},
          total: 0,
          openingBalance: 0,
        };
      }

      if (!partyMap[partyId].days[day]) {
        partyMap[partyId].days[day] = 0;
      }

      partyMap[partyId].days[day] += amount;
      partyMap[partyId].total += amount;
    }

    // Get opening balances (before selected month)
    const openingResults = await Promise.all(
      collections.map((col) => processEntries(col, true))
    );

    const openingFlat = openingResults.flat();

    for (const entry of openingFlat) {
      const { partyId, amount } = entry;
      if (!partyId || isNaN(amount)) continue;

      if (!partyMap[partyId]) {
        partyMap[partyId] = {
          party: partyId,
          days: {},
          total: 0,
          openingBalance: 0,
        };
      }

      partyMap[partyId].openingBalance += amount;
    }

    const totalDaysInMonth = 31;

    const result = Object.values(partyMap).map((partyEntry) => {
      const filledDays = {};
      for (let day = 1; day <= totalDaysInMonth; day++) {
        const dayStr = day.toString();
        const val = partyEntry.days[dayStr] ?? 0;
        filledDays[dayStr] = val !== 0 ? val.toString() : "";
      }
      const opening = Math.abs(partyEntry.openingBalance);
      const total = partyEntry.total;
      return {
        party: partyEntry.party,
        openingBalance: opening !== 0 ? opening.toString() : "",
        days: filledDays,
        total: total !== 0 ? total.toString() : "",
      };
    });

    res.status(200).json({
      message: "Monthly ledger summary generated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error in getMonthlyLedgerSummary:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getMultiLedgerPrint = async (req, res) => {
  const { selectedOption, companyCode } = req.params;
  const { startDate, endDate, selectedIds } = req.query;

  if (!selectedOption || !selectedIds || !companyCode) {
    return res.status(400).json({
      message:
        "selectedOption, selectedIds, and companyCode are required in params",
    });
  }

  const parsedStartDate = startDate ? new Date(startDate) : null;
  const parsedEndDate = endDate ? new Date(endDate) : null;

  const applyDateFilter = (query) => {
    if (parsedStartDate && parsedEndDate) {
      query.$expr = {
        $and: [
          {
            $gte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              parsedStartDate,
            ],
          },
          {
            $lte: [
              { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
              new Date(parsedEndDate.getTime() + 86400000),
            ],
          },
        ],
      };
    }
    return query;
  };

  const collections = [
    {
      model: SalesEntry,
      field: "party",
      type: "Tax Invoice",
      voucherType: "TI",
      alwaysDr: true,
    },
    {
      model: SalesReturn,
      field: "ledger",
      type: "Sales Return",
      voucherType: "SR",
      alwaysCr: true,
    },
    {
      model: Purchase,
      field: "ledger",
      type: "Tax Purchase",
      voucherType: "TP",
      alwaysCr: true,
    },
    {
      model: RetailPurchase,
      field: "ledger",
      type: "Retail Purchase",
      voucherType: "RP",
      alwaysCr: true,
    },
    {
      model: PurchaseReturn,
      field: "ledger",
      type: "Purchase Return",
      voucherType: "PR",
      alwaysDr: true,
    },
    {
      model: Payment,
      field: "entries.ledger",
      type: "Payment",
      voucherType: "PYM",
    },
    {
      model: Receipt,
      field: "entries.ledger",
      type: "Receipt",
      voucherType: "RCPT",
    },
    {
      model: Journal,
      field: "entries.ledger",
      type: "Journal",
      voucherType: "JRN",
    },
    {
      model: Contra,
      field: "entries.ledger",
      type: "Contra",
      voucherType: "CNT",
    },
    {
      model: GstExpense,
      field: "entries.ledger",
      type: "GST Expense",
      voucherType: "GEXP",
    },
    {
      model: CreditNoteWo,
      field: "entries.ledger",
      type: "Credit Note wo Stock",
      voucherType: "CNAV",
    },
    {
      model: DebitNoteWo,
      field: "entries.ledger",
      type: "Debit Note wo Stock",
      voucherType: "DNAV",
    },
  ];

  try {
    const idList = req.query.selectedIds?.split(",");
    let ledgerIds = [];

    if (parseInt(selectedOption) === 1) {
      ledgerIds = idList;
    } else if (parseInt(selectedOption) === 2) {
      const ledgers = await Ledger.find({
        ledgerGroup: { $in: idList },
      }).lean();
      ledgerIds = ledgers.map((l) => l._id.toString());
    } else {
      return res.status(400).json({ message: "Invalid selectedOption" });
    }

    const allPromises = collections.map(async (col) => {
      let query = { companyCode };
      const fieldParts = col.field.split(".");
      const isNested = fieldParts.length > 1;

      if (isNested) {
        query[fieldParts[0]] = {
          $elemMatch: { [fieldParts[1]]: { $in: ledgerIds } },
        };
      } else {
        query[col.field] = { $in: ledgerIds };
      }

      applyDateFilter(query);
      const results = await col.model.find(query).lean();

      return results.flatMap((doc) => {
        const baseData = {
          id: doc._id,
          date: doc.date,
          voucherType: col.voucherType,
          voucherName: col.type,
          billNumber: doc.billNumber || doc.dcNo || "",
          no: doc.no || "",
          narration: (doc.narration || doc.remark || doc.remarks || "")
            .toString()
            .trim(),
          stock: ["TI", "TP", "PR", "RP", "SR"].includes(col.voucherType)
            ? doc.entries || []
            : [],
        };

        if (isNested) {
          return (doc.entries || [])
            .filter((entry) => ledgerIds.includes(entry.ledger?.toString()))
            .map((entry) => {
              const accountType = entry.account || "";
              const amount = parseFloat(
                entry.debit || entry.credit || entry.amount || 0
              );
              const matchedLedgerId = entry.ledger?.toString();
              const otherLedger =
                (doc.entries || [])
                  .map((e) => e.ledger?.toString())
                  .filter((id) => id && id !== matchedLedgerId)[0] || null;

              return {
                ...baseData,
                ledger: entry.ledger,
                otherLedger,
                debit: accountType === "Dr" ? amount : 0,
                credit: accountType === "Cr" ? amount : 0,
              };
            });
        } else {
          const amount = parseFloat(doc.totalamount || doc.totalAmount || 0);
          return [
            {
              ...baseData,
              ledger: doc[col.field],
              debit: col.alwaysDr ? amount : 0,
              credit: col.alwaysCr ? amount : 0,
            },
          ];
        }
      });
    });

    const resultArrays = await Promise.all(allPromises);
    const flatResult = resultArrays.flat();

    // Sort by date
    flatResult.sort((a, b) => {
      const [dayA, monthA, yearA] = a.date.split("/").map(Number);
      const [dayB, monthB, yearB] = b.date.split("/").map(Number);
      return (
        new Date(yearA, monthA - 1, dayA) - new Date(yearB, monthB - 1, dayB)
      );
    });

    // Fetch all related ledgers with their group
    const allLedgerIds = [
      ...new Set(flatResult.map((item) => item.ledger.toString())),
    ];
    const ledgers = await Ledger.find({ _id: { $in: allLedgerIds } })
      .populate("ledgerGroup")
      .lean();

    const ledgerMap = {};
    const groupMap = {};

    for (const ledger of ledgers) {
      const id = ledger._id.toString();
      ledgerMap[id] = {
        name: ledger.name || "Unknown Ledger",
        opening: ledger.openingBalance,
        openingType: ledger.ledgerType,
        groupId: ledger.ledgerGroup?._id?.toString() || "ungrouped",
        groupName: ledger.ledgerGroup?.name || "Ungrouped",
      };

      // Prepare group map
      const gid = ledgerMap[id].groupId;
      if (!groupMap[gid]) {
        groupMap[gid] = {
          groupId: gid,
          groupName: ledgerMap[id].groupName,
          ledgers: [],
        };
      }
    }

    // Organize entries per ledger and assign to group
    const ledgerEntries = {};

    for (const item of flatResult) {
      const ledgerId = item.ledger.toString();
      if (!ledgerEntries[ledgerId]) ledgerEntries[ledgerId] = [];

      ledgerEntries[ledgerId].push({
        date: item.date,
        voucherType: item.voucherType,
        voucherName: item.voucherName,
        narration: item.narration,
        billNumber: item.billNumber,
        no: item.no,
        debit: item.debit,
        credit: item.credit,
        ledger: ledgerId,
        otherLedger: item.otherLedger || "",
        stock: item.stock || [],
      });
    }

    // Fill groupMap with ledger data
    for (const ledgerId of Object.keys(ledgerMap)) {
      const { name, groupId, opening, openingType } = ledgerMap[ledgerId];
      groupMap[groupId].ledgers.push({
        ledgerId,
        ledgerName: name,
        opening: opening,
        openingType: openingType,
        entries: ledgerEntries[ledgerId] || [],
      });
    }

    // Final output array per group
    const finalGroupedArray = Object.values(groupMap);

    res.status(200).json({
      message: "Multi-ledger vouchers grouped by ledger group",
      data: finalGroupedArray,
    });
  } catch (err) {
    console.error("Error fetching vouchers:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getLedgerGroupPeriodicSummary = async (req, res) => {
  const { ledgerGroupId, companyCode } = req.params;
  const { startDate, endDate, type = "Monthly" } = req.query;

  if (!ledgerGroupId || !companyCode) {
    return res.status(400).json({ message: "Missing required parameters" });
  }

  const parsedStartDate = new Date(startDate);
  const parsedEndDate = new Date(endDate);

  if (
    isNaN(parsedStartDate) ||
    isNaN(parsedEndDate) ||
    parsedStartDate > parsedEndDate
  ) {
    return res.status(400).json({ message: "Invalid date range" });
  }

  const ledgers = await Ledger.find({ ledgerGroup: ledgerGroupId })
    .select("_id")
    .lean();
  if (!ledgers.length) {
    return res
      .status(404)
      .json({ message: "No ledgers found in the specified ledger group" });
  }

  const partyIds = ledgers.map((l) => l._id);
  const ledgerGroup = await LedgerGroup.findById(ledgerGroupId).lean();
  const ledgerGroupName = ledgerGroup?.name || "";

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const summary = {};

  const models = [
    { model: SalesEntry, field: "party", type: "debit" },
    { model: SalesReturn, field: "ledger", type: "credit" },
    { model: Purchase, field: "ledger", type: "credit" },
    { model: RetailPurchase, field: "ledger", type: "credit" },
    { model: PurchaseReturn, field: "ledger", type: "debit" },
    { model: Receipt, field: "entries.ledger", type: "t" },
    { model: Payment, field: "entries.ledger", type: "t" },
    { model: Journal, field: "entries.ledger", type: "t" },
    { model: GstExpense, field: "entries.ledger", type: "t" },
    { model: CreditNoteWo, field: "entries.ledger", type: "t" },
    { model: DebitNoteWo, field: "entries.ledger", type: "t" },
    { model: Contra, field: "entries.ledger", type: "t" },
  ];

  const applyDateFilter = (query) => {
    query.$expr = {
      $and: [
        {
          $gte: [
            { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
            parsedStartDate,
          ],
        },
        {
          $lte: [
            { $dateFromString: { dateString: "$date", format: "%d/%m/%Y" } },
            new Date(parsedEndDate.getTime() + 86400000),
          ],
        },
      ],
    };
    return query;
  };

  const getQuarter = (month) => {
    if (month <= 3) return "Jan-Mar";
    if (month <= 6) return "Apr-Jun";
    if (month <= 9) return "Jul-Sep";
    return "Oct-Dec";
  };

  const getWeekRange = (dateStr) => {
    const [d, m, y] = dateStr.split("/").map(Number);
    const current = new Date(y, m - 1, d);

    // Normalize dates (remove time)
    const normCurrent = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate()
    );
    let start = new Date(
      parsedStartDate.getFullYear(),
      parsedStartDate.getMonth(),
      parsedStartDate.getDate()
    );
    const normEnd = new Date(
      parsedEndDate.getFullYear(),
      parsedEndDate.getMonth(),
      parsedEndDate.getDate()
    );

    while (start <= normEnd) {
      let end = new Date(start);
      end.setDate(start.getDate() + 6);
      if (end > normEnd) end = normEnd; // limit week end to overall end date

      if (normCurrent >= start && normCurrent <= end) {
        const format = (date) =>
          `${String(date.getDate()).padStart(2, "0")}-${
            monthNames[date.getMonth()]
          }`;
        return `${format(start)} - ${format(end)}`;
      }
      start.setDate(start.getDate() + 7);
    }
    return "";
  };

  const formatDate = (d) =>
    `${String(d.getDate()).padStart(2, "0")}/${String(
      d.getMonth() + 1
    ).padStart(2, "0")}/${d.getFullYear()}`;

  const totalLabel = `${
    monthNames[parsedStartDate.getMonth()]
  }-${parsedStartDate.getFullYear()} - ${
    monthNames[parsedEndDate.getMonth()]
  }-${parsedEndDate.getFullYear()}`;

  const initializeSummary = (type) => {
    const cursor = new Date(parsedStartDate);
    const addKey = (label, start, end) => {
      summary[label] = {
        label,
        totalDebit: 0,
        totalCredit: 0,
        startDate: start,
        endDate: end,
      };
    };

    while (cursor <= parsedEndDate) {
      const dd = String(cursor.getDate()).padStart(2, "0");
      const mm = String(cursor.getMonth() + 1).padStart(2, "0");
      const yy = String(cursor.getFullYear()).slice(-2);
      const month = cursor.getMonth();

      if (type === "Daily") {
        const label = `${dd}-${mm}-${yy}`;
        const dateStr = formatDate(cursor);
        addKey(label, dateStr, dateStr);
        cursor.setDate(cursor.getDate() + 1);
      } else if (type === "Weekly") {
        const start = new Date(
          cursor.getFullYear(),
          cursor.getMonth(),
          cursor.getDate()
        );
        let end = new Date(start);
        end.setDate(start.getDate() + 6);
        if (end > parsedEndDate)
          end = new Date(
            parsedEndDate.getFullYear(),
            parsedEndDate.getMonth(),
            parsedEndDate.getDate()
          );

        const label = `${String(start.getDate()).padStart(2, "0")}-${
          monthNames[start.getMonth()]
        } - ${String(end.getDate()).padStart(2, "0")}-${
          monthNames[end.getMonth()]
        }`;

        addKey(label, formatDate(start), formatDate(end));
        cursor.setDate(cursor.getDate() + 7);
      } else if (type === "Quarterly") {
        const quarter = getQuarter(month + 1);
        const start = new Date(cursor);
        const end = new Date(cursor.getFullYear(), cursor.getMonth() + 3, 0);
        if (end > parsedEndDate) end.setTime(parsedEndDate.getTime());
        addKey(quarter, formatDate(start), formatDate(end));
        cursor.setMonth(cursor.getMonth() + 3);
      } else if (type === "Total") {
        addKey(
          totalLabel,
          formatDate(parsedStartDate),
          formatDate(parsedEndDate)
        );
        return;
      } else {
        const label = `${monthNames[month]}-${yy}`;
        const start = new Date(cursor);
        let end = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
        if (end > parsedEndDate) end.setTime(parsedEndDate.getTime());
        addKey(label, formatDate(start), formatDate(end));
        cursor.setMonth(cursor.getMonth() + 1);
      }
    }
  };

  const getSummaryKey = (entryDateStr) => {
    const [dd, mm, yy] = entryDateStr.split("/");
    const month = parseInt(mm, 10);
    const year = yy.slice(-2);

    if (type === "Total") return totalLabel;

    if (type === "Daily") return `${dd}-${mm}-${year}`;
    if (type === "Weekly") return getWeekRange(entryDateStr);
    if (type === "Quarterly") return getQuarter(month);
    return `${monthNames[month - 1]}-${year}`;
  };

  const processEntries = (entries, entryType, field) => {
    entries.forEach((entry) => {
      if (entryType === "t" && entry.entries) {
        entry.entries.forEach((subEntry) => {
          if (partyIds.some((id) => id.equals(subEntry.ledger))) {
            const amount = Number(subEntry.debit || subEntry.credit || 0);
            const isDebit = subEntry.account === "Dr";
            const key = getSummaryKey(entry.date);
            if (summary[key]) {
              summary[key].totalDebit += isDebit ? amount : 0;
              summary[key].totalCredit += !isDebit ? amount : 0;
            }
          }
        });
      } else {
        const amount = Number(entry.totalamount || entry.totalAmount || 0);
        const key = getSummaryKey(entry.date);

        const target = field.includes(".")
          ? entry?.entries?.[0]?.[field.split(".")[1]]
          : entry[field];

        if (partyIds.some((id) => id.equals(target)) && summary[key]) {
          summary[key].totalDebit += entryType === "debit" ? amount : 0;
          summary[key].totalCredit += entryType === "credit" ? amount : 0;
        }
      }
    });
  };

  try {
    initializeSummary(type);

    const results = await Promise.all(
      models.map(({ model, field }) => {
        const query = { companyCode };
        if (!field.includes(".")) query[field] = { $in: partyIds };
        return model.find(applyDateFilter(query)).lean();
      })
    );

    results.forEach((entries, i) => {
      const { type: entryType, field } = models[i];
      processEntries(entries, entryType, field);
    });

    const responseData =
      type === "Total" ? [summary[totalLabel]] : Object.values(summary);

    res.status(200).json({
      message: `Ledger Group ${type} summary fetched successfully`,
      data: responseData,
    });
  } catch (error) {
    console.error("Error in getLedgerGroupPeriodicSummary:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getLedgerEntries,
  getLedgerPeriodicSummary,
  getLedgerGroupSummary,
  getLedgerOutstandingBills,
  getLedgerStatementTFormat,
  getLedgerGroupVouchers,
  getAgeWiseBillReport,
  getVoucherWiseBillReport,
  getDayBookData,
  getMonthlyLedgerSummary,
  getMultiLedgerPrint,
  getLedgerGroupPeriodicSummary,
};



