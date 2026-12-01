package org.springframework.samples.petclinic.mcp.tools;

import java.util.List;

import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpToolParam;
import org.springframework.samples.petclinic.mcp.client.PetclinicApiClient;
import org.springframework.samples.petclinic.mcp.client.dto.Pet;
import org.springframework.samples.petclinic.mcp.client.dto.PetFields;
import org.springframework.samples.petclinic.mcp.client.dto.PetType;
import org.springframework.stereotype.Component;

/**
 * ペットの MCP ツール（{@code list_pets} / {@code create_pet}）。
 * {@code list_pets} の {@code ownerId} 絞り込みは API にクエリが無いためサーバー側でフィルタする。
 */
@Component
public class PetTools {

    private final PetclinicApiClient apiClient;

    public PetTools(PetclinicApiClient apiClient) {
        this.apiClient = apiClient;
    }

    @McpTool(
        name = "list_pets",
        description = """
            ペット一覧を取得します。ownerId を指定すると、その飼い主のペットだけに絞り込みます。
            既定ではペット名などは仮名化されます。実名が必要な場合は、その都度ユーザーに同意を確認し、
            grant_personal_data_consent（confirmed=true）のあと本ツールを再実行してください（同意は実名返却 1 回で消費）。""",
        annotations = @McpTool.McpAnnotations(readOnlyHint = true, destructiveHint = false)
    )
    public List<Pet> listPets(
        @McpToolParam(description = "飼い主 ID（省略可）", required = false) Integer ownerId
    ) {
        List<Pet> pets = apiClient.listPets();
        if (ownerId == null) {
            return pets;
        }
        return pets.stream().filter(pet -> ownerId.equals(pet.ownerId())).toList();
    }

    @McpTool(
        name = "create_pet",
        description = "飼い主にペットを登録します。birthDate は yyyy-MM-dd、petTypeId は list_pet_types で確認できます。",
        annotations = @McpTool.McpAnnotations(readOnlyHint = false, destructiveHint = false)
    )
    public Pet createPet(
        @McpToolParam(description = "飼い主 ID", required = true) int ownerId,
        @McpToolParam(description = "ペット名", required = true) String name,
        @McpToolParam(description = "生年月日（yyyy-MM-dd）", required = true) String birthDate,
        @McpToolParam(description = "ペット種別 ID", required = true) int petTypeId
    ) {
        PetType type = apiClient.requirePetType(petTypeId);
        return apiClient.createPet(ownerId, new PetFields(name, birthDate, new PetType(type.id(), type.name())));
    }
}