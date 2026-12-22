
import { strict as assert } from "node:assert";
import { z } from "zod";

import {
  categoryIdSchema,
  createCategorySchema,
  updateCategorySchema,
  categoryListSchema,
  categoryTreeSchema,
  categoryChildrenSchema,
} from "../modules/categories/category.schema.js";

interface ValidationTest {
  name: string;
  schema: z.ZodType;
  input: unknown;
  expected: boolean;
}

const tests: ValidationTest[] = [
  {
    name: "Valid category ID",
    schema: categoryIdSchema,
    input: { params: { categoryId: "1" } },
    expected: true,
  },
  {
    name: "Invalid category ID",
    schema: categoryIdSchema,
    input: { params: { categoryId: "-1" } },
    expected: false,
  },
  {
    name: "Scientific notation ID",
    schema: categoryIdSchema,
    input: { params: { categoryId: "1e2" } },
    expected: false,
  },
  {
    name: "Create root category",
    schema: createCategorySchema,
    input: {
      body: { categoryName: "Frozen Foods" },
    },
    expected: true,
  },
  {
    name: "Create child category",
    schema: createCategorySchema,
    input: {
      body: {
        categoryName: "Frozen Vegetables",
        parentCategoryId: 16,
      },
    },
    expected: true,
  },
  {
    name: "Empty category name",
    schema: createCategorySchema,
    input: {
      body: { categoryName: "   " },
    },
    expected: false,
  },
  {
    name: "Invalid parent ID",
    schema: createCategorySchema,
    input: {
      body: {
        categoryName: "Frozen Foods",
        parentCategoryId: 0,
      },
    },
    expected: false,
  },
  {
    name: "Unknown body property",
    schema: createCategorySchema,
    input: {
      body: {
        categoryName: "Frozen Foods",
        isActive: false,
      },
    },
    expected: false,
  },
  {
    name: "Valid partial update",
    schema: updateCategorySchema,
    input: {
      params: { categoryId: "16" },
      body: {
        categoryName: "Frozen Food Products",
      },
    },
    expected: true,
  },
  {
    name: "Remove parent category",
    schema: updateCategorySchema,
    input: {
      params: { categoryId: "16" },
      body: { parentCategoryId: null },
    },
    expected: true,
  },
  {
    name: "Empty update",
    schema: updateCategorySchema,
    input: {
      params: { categoryId: "16" },
      body: {},
    },
    expected: false,
  },
  {
    name: "Default pagination",
    schema: categoryListSchema,
    input: { query: {} },
    expected: true,
  },
  {
    name: "Valid category filters",
    schema: categoryListSchema,
    input: {
      query: {
        page: "2",
        limit: "5",
        search: "Grocery",
        isActive: "false",
      },
    },
    expected: true,
  },
  {
    name: "Root category filter",
    schema: categoryListSchema,
    input: {
      query: { parentCategoryId: "null" },
    },
    expected: true,
  },
  {
    name: "Invalid pagination limit",
    schema: categoryListSchema,
    input: { query: { limit: "500" } },
    expected: false,
  },
  {
    name: "Invalid boolean filter",
    schema: categoryListSchema,
    input: { query: { isActive: "yes" } },
    expected: false,
  },
  {
    name: "Default category tree",
    schema: categoryTreeSchema,
    input: { query: {} },
    expected: true,
  },
  {
    name: "Category children",
    schema: categoryChildrenSchema,
    input: {
      params: { categoryId: "1" },
      query: { includeInactive: "true" },
    },
    expected: true,
  },
];

let passed = 0;

for (const test of tests) {
  const result = test.schema.safeParse(test.input);

  const success = result.success === test.expected;

  if (success) {
    passed++;
  }

  console.log(
    `${success ? "PASS" : "FAIL"}: ${test.name}`
  );

  if (!success) {
    console.dir(result, { depth: null });
  }
}

console.log(`\nResult: ${passed}/${tests.length} passed`);

if (passed !== tests.length) {
  process.exitCode = 1;
}

// Verify transformed output values

assert.deepEqual(
  categoryIdSchema.parse({
    params: { categoryId: "15" },
  }),
  {
    params: { categoryId: 15 },
  }
);

assert.deepEqual(
  createCategorySchema.parse({
    body: { categoryName: "  Frozen Foods  " },
  }),
  {
    body: {
      categoryName: "Frozen Foods",
      description: null,
      parentCategoryId: null,
    },
  }
);

assert.deepEqual(
  categoryListSchema.parse({
    query: {
      isActive: "false",
      parentCategoryId: "null",
    },
  }),
  {
    query: {
      page: 1,
      limit: 10,
      isActive: false,
      parentCategoryId: null,
    },
  }
);

assert.deepEqual(
  updateCategorySchema.parse({
    params: { categoryId: "16" },
    body: { parentCategoryId: null },
  }),
  {
    params: { categoryId: 16 },
    body: { parentCategoryId: null },
  }
);

assert.deepEqual(
  categoryTreeSchema.parse({
    query: {},
  }),
  {
    query: { includeInactive: false },
  }
);

console.log("All transformed output assertions passed");
