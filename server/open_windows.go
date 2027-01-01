package main

import (
	"syscall"
	"unsafe"
)

// Asks Windows to open a page in the usual browser, the same way a double-click does
func openPage(u string) {
	verb, _ := syscall.UTF16PtrFromString("open")
	page, _ := syscall.UTF16PtrFromString(u)
	syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW").Call(0, uintptr(unsafe.Pointer(verb)), uintptr(unsafe.Pointer(page)), 0, 0, 1)
}
