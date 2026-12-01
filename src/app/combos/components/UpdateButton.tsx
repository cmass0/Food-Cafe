"use client";
import ConfirmModal from "@/components/ConfirmModal";
import { useRouter } from "next/navigation";

export default function ComboUpdateButton({ id }: { id: string }) {
  const router = useRouter();
  const editRouteHandler = () => {
    router.push(`/combos/edit?id=${id}`);
  };
  return (
    <ConfirmModal
      btnText="수정"
      comfirmText={<>레시피 조합 수정을 진행하시겠습니까?</>}
      content="레시피 조합 수정을 원하시면 확인 버튼을 눌러주세요."
      comfirmtype="수정"
      oncomfirm={() => {
        editRouteHandler();
      }}
      triggerClassName="bg-primary text-white hover:bg-primary-hover"
      comfirmClassName="bg-primary text-white hover:bg-primary-hover"
    />
  );
}
