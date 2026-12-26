
#define _UNICODE
#include <windows.h>
#include <wchar.h>
int WINAPI wWinMain(HINSTANCE a,HINSTANCE b,PWSTR cmd,int show){
    WCHAR dir[32768], target[32768];
    if(!GetModuleFileNameW(NULL,dir,32500))return 1;
    WCHAR *end=wcsrchr(dir,L'\\');
    if(!end)return 1;
    *end=0;
    swprintf(target,32767,L"%ls\\app\\ui\\electron.exe",dir);
    STARTUPINFOW si={0};PROCESS_INFORMATION pi={0};si.cb=sizeof(si);
    if(!CreateProcessW(target,NULL,NULL,NULL,FALSE,0,NULL,dir,&si,&pi)){
        MessageBoxW(NULL,L"请先完整解压 ZIP，再打开 Java 研习室。请保持 app 文件夹和启动程序在一起。",L"Java 研习室",MB_OK|MB_ICONWARNING);
        return 1;
    }
    CloseHandle(pi.hThread);CloseHandle(pi.hProcess);return 0;
}
