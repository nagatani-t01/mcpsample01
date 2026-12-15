/*
 * Copyright 2024-2026 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package org.springframework.samples.petclinic.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;

class OwnerSortTests {

    @Test
    void parseLastNameAsc() {
        OwnerSort sort = OwnerSort.parse("lastName,asc");
        assertEquals("lastName", sort.getProperty());
        assertTrue(sort.isAscending());
        assertEquals(" ORDER BY owner.lastName ASC, owner.firstName ASC", sort.toJpaOrderBy("owner"));
        assertEquals(" ORDER BY last_name ASC, first_name ASC", sort.toSqlOrderBy());
        Sort springSort = sort.toSpringSort();
        assertEquals("lastName", springSort.iterator().next().getProperty());
    }

    @Test
    void parseCityDesc() {
        OwnerSort sort = OwnerSort.parse("city,desc");
        assertEquals("city", sort.getProperty());
        assertFalse(sort.isAscending());
        assertEquals(" ORDER BY city DESC", sort.toSqlOrderBy());
    }

    @Test
    void rejectUnknownField() {
        assertNull(OwnerSort.parse("pets,asc"));
        assertNull(OwnerSort.parse("telephone,asc"));
        assertNull(OwnerSort.parse(""));
        assertNull(OwnerSort.parse(null));
    }
}
